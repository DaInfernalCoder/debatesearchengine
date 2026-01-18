import OpenAI from 'openai';

let openaiInstance: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiInstance) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }
    openaiInstance = new OpenAI({ apiKey });
  }
  return openaiInstance;
}

const EMBEDDING_MODEL = 'text-embedding-3-small';
const MAX_TOKENS = 8191; // Max tokens for text-embedding-3-small

/**
 * Truncate text to fit within token limit (rough estimate: 4 chars per token)
 */
function truncateText(text: string, maxChars: number = MAX_TOKENS * 4): string {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars);
}

/**
 * Generate embedding for a single text
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const truncatedText = truncateText(text);
  
  const response = await getOpenAI().embeddings.create({
    model: EMBEDDING_MODEL,
    input: truncatedText,
  });

  return response.data[0].embedding;
}

/**
 * Generate embeddings for multiple texts in batch
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const truncatedTexts = texts.map(t => truncateText(t));
  
  // OpenAI API allows batch embedding
  const response = await getOpenAI().embeddings.create({
    model: EMBEDDING_MODEL,
    input: truncatedTexts,
  });

  // Sort by index to maintain order
  const sorted = response.data.sort((a, b) => a.index - b.index);
  return sorted.map(item => item.embedding);
}
