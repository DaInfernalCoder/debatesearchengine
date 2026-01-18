import { createServerClient } from './supabase';
import { generateEmbedding } from './embeddings';
import type { SearchResult } from '@/types';

const KEYWORD_WEIGHT = 0.4;
const SEMANTIC_WEIGHT = 0.6;
const SIMILARITY_THRESHOLD = 0.5;
const MAX_RESULTS = 20;

/**
 * Perform hybrid search combining keyword and semantic search
 */
export async function hybridSearch(query: string): Promise<SearchResult[]> {
  const supabase = createServerClient();
  
  // Generate query embedding
  const queryEmbedding = await generateEmbedding(query);
  
  // Use Supabase RPC function for hybrid search
  const { data, error } = await supabase.rpc('hybrid_search', {
    query_text: query,
    query_embedding: queryEmbedding,
    match_count: MAX_RESULTS,
    keyword_weight: KEYWORD_WEIGHT,
    semantic_weight: SEMANTIC_WEIGHT,
    similarity_threshold: SIMILARITY_THRESHOLD,
  });

  if (error) {
    console.error('Hybrid search error:', error);
    throw new Error(`Search failed: ${error.message}`);
  }

  return (data || []) as SearchResult[];
}

/**
 * Simple keyword-only search fallback
 */
export async function keywordSearch(query: string): Promise<SearchResult[]> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .textSearch('text', query, {
      type: 'websearch',
      config: 'english',
    })
    .limit(MAX_RESULTS);

  if (error) {
    console.error('Keyword search error:', error);
    throw new Error(`Search failed: ${error.message}`);
  }

  return (data || []) as SearchResult[];
}
