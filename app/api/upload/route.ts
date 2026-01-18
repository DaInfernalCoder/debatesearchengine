import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { parseDocx } from '@/lib/mammoth';
import { splitIntoCards } from '@/lib/cardSplitter';
import { generateEmbeddings } from '@/lib/embeddings';
import type { UploadResponse } from '@/types';

export const maxDuration = 60; // Allow up to 60 seconds for processing

export async function POST(request: NextRequest): Promise<NextResponse<UploadResponse>> {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const filename = file.name.toLowerCase();
    if (!filename.endsWith('.docx')) {
      return NextResponse.json(
        { success: false, error: 'Only .docx files are accepted' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();

    const { data: existingDocument, error: existingDocumentError } = await supabase
      .from('documents')
      .select('id')
      .eq('filename', file.name)
      .maybeSingle();

    if (existingDocumentError) {
      console.error('Existing document lookup error:', existingDocumentError);
      return NextResponse.json(
        { success: false, error: `Failed to check existing documents: ${existingDocumentError.message}` },
        { status: 500 }
      );
    }

    if (existingDocument) {
      const { count: existingCardCount, error: existingCardCountError } = await supabase
        .from('cards')
        .select('*', { count: 'exact', head: true })
        .eq('document_id', existingDocument.id);

      if (existingCardCountError) {
        console.error('Existing cards lookup error:', existingCardCountError);
        return NextResponse.json(
          { success: false, error: `Failed to load existing cards: ${existingCardCountError.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        document_id: existingDocument.id,
        card_count: existingCardCount ?? 0,
        message: 'Document already exists',
      });
    }

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload original file to Supabase Storage
    const storagePath = `uploads/${Date.now()}-${file.name}`;
    const { error: storageError } = await supabase.storage
      .from('documents')
      .upload(storagePath, buffer, {
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

    if (storageError) {
      console.error('Storage upload error:', storageError);
      return NextResponse.json(
        { success: false, error: `Failed to store file: ${storageError.message}` },
        { status: 500 }
      );
    }

    // Create document record
    const { data: document, error: docError } = await supabase
      .from('documents')
      .insert({
        filename: file.name,
        storage_path: storagePath,
      })
      .select()
      .single();

    if (docError || !document) {
      console.error('Document insert error:', docError);
      return NextResponse.json(
        { success: false, error: `Failed to create document record: ${docError?.message}` },
        { status: 500 }
      );
    }

    // Parse DOCX to HTML
    const { html, messages } = await parseDocx(buffer);
    
    if (messages.length > 0) {
      console.log('Mammoth messages:', messages);
    }

    // Split HTML into cards
    const cards = splitIntoCards(html);

    if (cards.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No cards found in document. Ensure your document has Heading 2 styles for card titles.' },
        { status: 400 }
      );
    }

    // Generate embeddings for all cards
    const cardTexts = cards.map(c => c.text);
    const embeddings = await generateEmbeddings(cardTexts);

    // Insert cards into database
    const cardsToInsert = cards.map((card, index) => ({
      document_id: document.id,
      title: card.title,
      html: card.html,
      text: card.text,
      embedding: embeddings[index],
      order_index: card.order_index,
    }));

    const { error: cardsError } = await supabase
      .from('cards')
      .insert(cardsToInsert);

    if (cardsError) {
      console.error('Cards insert error:', cardsError);
      return NextResponse.json(
        { success: false, error: `Failed to store cards: ${cardsError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      document_id: document.id,
      card_count: cards.length,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' },
      { status: 500 }
    );
  }
}
