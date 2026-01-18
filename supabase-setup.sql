-- Debate Card Search System - Supabase Setup
-- Run this SQL in your Supabase SQL Editor

-- 1. Enable pgvector extension
create extension if not exists vector;

-- 2. Create documents table
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  storage_path text not null,
  created_at timestamptz default now()
);

-- Prevent duplicate filenames
alter table documents
  add constraint documents_filename_unique unique (filename);

-- 3. Create cards table with vector support
create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade,
  title text not null,
  html text not null,
  text text not null,
  embedding vector(1536),
  order_index integer not null,
  created_at timestamptz default now()
);

-- 4. Create full-text search index
create index if not exists cards_text_search_idx on cards using gin(to_tsvector('english', text));

-- 5. Create vector similarity index (for faster semantic search)
create index if not exists cards_embedding_idx on cards using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- 6. Create hybrid search function
create or replace function hybrid_search(
  query_text text,
  query_embedding vector(1536),
  match_count int default 20,
  keyword_weight double precision default 0.4,
  semantic_weight double precision default 0.6,
  similarity_threshold double precision default 0.5
)
returns table (
  id uuid,
  document_id uuid,
  title text,
  html text,
  text text,
  order_index integer,
  created_at timestamptz,
  keyword_score double precision,
  semantic_score double precision,
  combined_score double precision
)
language plpgsql
as $$
begin
  return query
  with keyword_results as (
    select
      c.id,
      c.document_id,
      c.title,
      c.html,
      c.text,
      c.order_index,
      c.created_at,
      ts_rank(to_tsvector('english', c.text), plainto_tsquery('english', query_text))::double precision as kw_score
    from cards c
    where to_tsvector('english', c.text) @@ plainto_tsquery('english', query_text)
  ),
  semantic_results as (
    select
      c.id,
      c.document_id,
      c.title,
      c.html,
      c.text,
      c.order_index,
      c.created_at,
      (1 - (c.embedding <=> query_embedding))::double precision as sem_score
    from cards c
    where c.embedding is not null
      and (1 - (c.embedding <=> query_embedding)) > similarity_threshold
  ),
  combined as (
    select
      coalesce(k.id, s.id) as id,
      coalesce(k.document_id, s.document_id) as document_id,
      coalesce(k.title, s.title) as title,
      coalesce(k.html, s.html) as html,
      coalesce(k.text, s.text) as text,
      coalesce(k.order_index, s.order_index) as order_index,
      coalesce(k.created_at, s.created_at) as created_at,
      coalesce(k.kw_score, 0::double precision) as keyword_score,
      coalesce(s.sem_score, 0::double precision) as semantic_score,
      (coalesce(k.kw_score, 0::double precision) * keyword_weight + coalesce(s.sem_score, 0::double precision) * semantic_weight) as combined_score
    from keyword_results k
    full outer join semantic_results s on k.id = s.id
  )
  select
    combined.id,
    combined.document_id,
    combined.title,
    combined.html,
    combined.text,
    combined.order_index,
    combined.created_at,
    combined.keyword_score,
    combined.semantic_score,
    combined.combined_score
  from combined
  order by combined.combined_score desc
  limit match_count;
end;
$$;

-- 7. Create storage bucket for DOCX files (run in Supabase dashboard or via API)
-- Note: Create a bucket named 'documents' in Supabase Storage dashboard

-- 8. Set up RLS policies (optional but recommended for production)
alter table documents enable row level security;
alter table cards enable row level security;

-- Allow public read access to cards (for search)
create policy "Allow public read access to cards"
  on cards for select
  to anon
  using (true);

-- Allow public read access to documents
create policy "Allow public read access to documents"
  on documents for select
  to anon
  using (true);

-- Allow service role to insert/update/delete
create policy "Allow service role full access to cards"
  on cards for all
  to service_role
  using (true);

create policy "Allow service role full access to documents"
  on documents for all
  to service_role
  using (true);
