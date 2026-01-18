**IMPORTANT: Always update claude.md if necessary if something changes and certain parts become out of date because of your changes.**

# Debate Card Search System

A Next.js web application for searching debate cards from DOCX files with hybrid keyword + semantic search.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL + pgvector)
- **DOCX Parsing**: Mammoth.js
- **Embeddings**: OpenAI text-embedding-3-small (1536 dimensions)
- **Search**: Hybrid (PostgreSQL full-text + vector similarity)

## Project Structure

```
/app
  /page.tsx              # Main search page
  /upload/page.tsx       # Upload page
  /api
    /upload/route.ts     # File upload & processing endpoint
    /search/route.ts     # Search endpoint
/components
  /SearchBar.tsx         # Search input component
  /CardList.tsx          # Search results list
  /CardViewer.tsx        # Full card display with HTML
  /UploadZone.tsx        # Drag-and-drop upload zone
/lib
  /supabase.ts           # Supabase client setup (lazy-loaded)
  /mammoth.ts            # DOCX to HTML conversion
  /cardSplitter.ts       # Split HTML by h2 boundaries
  /embeddings.ts         # OpenAI embedding generation (lazy-loaded)
  /search.ts             # Hybrid search logic
/types
  /index.ts              # TypeScript type definitions
```

## Setup Requirements

### 1. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL in `supabase-setup.sql` in the SQL Editor
3. Create a storage bucket named `documents`
4. Get your project URL and keys from Settings > API

### 2. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
OPENAI_API_KEY=your_openai_api_key
```

### 3. Running Locally

```bash
npm install
npm run dev
```

## Card Splitting Rules

Cards are split based on `<h2>` tags in the HTML output:
- Each card starts at an `<h2>` and ends before the next `<h2>`
- Use **Heading 2** style in Word for card titles
- Alternatively, use a custom "Card Title" style mapped to h2

## Formatting Preservation

The following Word formatting is preserved:
- **Bold** (`<strong>`)
- *Italic* (`<em>`)
- Underline (`<u>`)
- Highlights (`<mark>`) - must be explicit Word highlights, not shading

## Search Modes

- **Hybrid** (default): Combines 40% keyword score + 60% semantic score
- **Keyword only**: Falls back to PostgreSQL full-text search

## Mobile Optimization

The app is designed to be responsive and work on both desktop and mobile devices.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
npm run start    # Start production server
```

## Database Schema

See `supabase-setup.sql` for the complete schema including:
- `documents` table - stores uploaded file metadata
- `cards` table - stores parsed cards with embeddings
- `hybrid_search` function - combines keyword and semantic search
- RLS policies for security

## Duplicate Prevention

The system prevents duplicate document uploads based on filename:
- Database constraint: Unique constraint on `documents.filename`
- API validation: Checks for existing documents before upload
- Behavior: Returns existing document info if duplicate detected
- User feedback: Success message indicates when a document already exists

## Usage

1. **Upload debate cases**: Navigate to `/upload` and drag-and-drop DOCX files
2. **Search cards**: Navigate to `/` (home) and search for cards across all uploaded documents
