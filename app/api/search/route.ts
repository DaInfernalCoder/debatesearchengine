import { NextRequest, NextResponse } from 'next/server';
import { hybridSearch, keywordSearch } from '@/lib/search';
import type { SearchResponse } from '@/types';

export async function GET(request: NextRequest): Promise<NextResponse<SearchResponse | { error: string }>> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const mode = searchParams.get('mode') || 'hybrid';

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query parameter "q" is required' },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();

    let results;
    
    if (mode === 'keyword') {
      results = await keywordSearch(trimmedQuery);
    } else {
      // Default to hybrid search
      try {
        results = await hybridSearch(trimmedQuery);
      } catch (hybridError) {
        // Fall back to keyword search if hybrid fails
        console.warn('Hybrid search failed, falling back to keyword:', hybridError);
        results = await keywordSearch(trimmedQuery);
      }
    }

    return NextResponse.json({
      results,
      query: trimmedQuery,
      total: results.length,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Search failed' },
      { status: 500 }
    );
  }
}
