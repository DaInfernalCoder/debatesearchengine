export interface Document {
  id: string;
  filename: string;
  storage_path: string;
  created_at: string;
}

export interface Card {
  id: string;
  document_id: string;
  title: string;
  html: string;
  text: string;
  embedding?: number[];
  order_index: number;
  created_at: string;
}

export interface SearchResult extends Card {
  keyword_score?: number;
  semantic_score?: number;
  combined_score?: number;
}

export interface UploadResponse {
  success: boolean;
  document_id?: string;
  card_count?: number;
  error?: string;
  message?: string;
}

export interface SearchResponse {
  results: SearchResult[];
  query: string;
  total: number;
}
