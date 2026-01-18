# Testing Guide for Debate Card Search System

## Prerequisites

- ✅ Dev server running at http://localhost:3000
- ✅ All environment variables configured
- ✅ Supabase database and storage set up
- ✅ OpenAI API key active

## Test 1: Upload a DOCX File

### Prepare Test Document

Create a Word document with the following structure:

```
Heading 1: My Debate Case

Heading 2: Card Title 1
This is the content of the first card. It can include **bold text**, *italic text*, and underlined text.

Heading 2: Card Title 2
This is the second card with more content. You can add highlights and other formatting.

Heading 2: Card Title 3
Third card content here.
```

**Important**: Use Word's "Heading 2" style for card titles, not just bold text.

### Upload Steps

1. Navigate to http://localhost:3000/upload
2. Drag and drop your .docx file into the upload zone (or click to browse)
3. Wait for processing (should take 5-15 seconds depending on file size)
4. You should see a success message with the number of cards processed

### Expected Results

- ✅ File uploads successfully
- ✅ Document is stored in Supabase Storage (`documents` bucket)
- ✅ Document record created in `documents` table
- ✅ Cards are split by H2 boundaries
- ✅ Embeddings generated for each card
- ✅ Cards inserted into `cards` table with embeddings

### Verify in Supabase

1. Go to your Supabase dashboard
2. Check Storage > documents bucket - you should see your uploaded file
3. Check Table Editor > documents - you should see a record
4. Check Table Editor > cards - you should see multiple records (one per card)

## Test 2: Search for Cards (Keyword Search)

### Test Queries

1. **Exact keyword match**: Search for a word that appears in one of your cards
   - Expected: Cards containing that exact word should appear first

2. **Phrase search**: Search for a multi-word phrase from your document
   - Expected: Cards with that phrase should rank highly

3. **Partial match**: Search for part of a word or concept
   - Expected: Related cards should appear

### Expected Results

- ✅ Search returns results within 1-2 seconds
- ✅ Results are ranked by relevance
- ✅ Card titles are displayed
- ✅ Card content preview is shown
- ✅ Formatting (bold, italic, underline) is preserved in results

## Test 3: Search for Cards (Semantic Search)

### Test Queries

1. **Conceptual search**: Search for a concept using different words than in the document
   - Example: If your card says "global warming", search for "climate change"
   - Expected: Semantically similar cards should appear

2. **Question format**: Ask a question related to your cards
   - Example: "What are the impacts of trade policy?"
   - Expected: Relevant cards should appear even if they don't contain those exact words

3. **Synonyms**: Search using synonyms of words in your cards
   - Expected: Cards with related concepts should appear

### Expected Results

- ✅ Semantic search finds conceptually related cards
- ✅ Results include cards that don't have exact keyword matches
- ✅ Hybrid scoring combines keyword and semantic relevance
- ✅ Search completes within 2-3 seconds (includes embedding generation)

## Test 4: Edge Cases

### Empty Search
- Navigate to http://localhost:3000
- Try to search with an empty query
- Expected: Error message or no action

### No Results
- Search for a term that doesn't exist in any cards
- Expected: "No results found" message

### Special Characters
- Search for terms with special characters (quotes, parentheses, etc.)
- Expected: Search handles them gracefully

### Large Files
- Upload a DOCX with 50+ cards
- Expected: Processing completes successfully (may take 30-60 seconds)

## Test 5: Mobile Responsiveness

### Desktop (1920x1080)
- ✅ Search bar is wide and centered
- ✅ Results display in a clean list
- ✅ Upload zone is large and easy to use

### Tablet (768x1024)
- ✅ Layout adjusts appropriately
- ✅ All features remain accessible

### Mobile (375x667)
- ✅ Search bar is full width
- ✅ Results stack vertically
- ✅ Upload zone is touch-friendly
- ✅ Navigation is easy

## Test 6: Error Handling

### Invalid File Type
- Try uploading a .pdf or .txt file
- Expected: Error message "Only .docx files are accepted"

### File Without H2 Headings
- Upload a DOCX without any Heading 2 styles
- Expected: Error message about needing Heading 2 styles

### Network Error Simulation
- Disconnect internet and try to search
- Expected: Graceful error message

## Performance Benchmarks

### Upload Performance
- Small file (1-5 cards): < 10 seconds
- Medium file (10-20 cards): 15-30 seconds
- Large file (50+ cards): 30-90 seconds

### Search Performance
- Keyword search: < 1 second
- Hybrid search: 1-3 seconds (includes embedding generation)
- Results rendering: < 500ms

## Database Verification Queries

Run these in Supabase SQL Editor to verify data:

```sql
-- Check total documents
SELECT COUNT(*) FROM documents;

-- Check total cards
SELECT COUNT(*) FROM cards;

-- Check cards with embeddings
SELECT COUNT(*) FROM cards WHERE embedding IS NOT NULL;

-- View recent uploads
SELECT filename, created_at, 
  (SELECT COUNT(*) FROM cards WHERE document_id = documents.id) as card_count
FROM documents
ORDER BY created_at DESC
LIMIT 10;

-- Test hybrid search function
SELECT title, combined_score 
FROM hybrid_search(
  'your search term',
  (SELECT embedding FROM cards LIMIT 1),
  20,
  0.4,
  0.6,
  0.5
)
LIMIT 5;
```

## Troubleshooting

### Upload Fails
1. Check browser console for errors
2. Check terminal logs for server errors
3. Verify SUPABASE_SERVICE_ROLE_KEY is correct
4. Check Supabase Storage bucket exists and is accessible

### Search Returns No Results
1. Verify cards were inserted (check Supabase table)
2. Check that embeddings were generated (embedding column not null)
3. Try keyword-only search mode
4. Check OpenAI API key is valid

### Formatting Not Preserved
1. Ensure Word document uses proper styles (not just manual formatting)
2. Check that Mammoth.js is parsing correctly
3. Verify HTML is being stored in the database

## Success Criteria

✅ All tests pass without errors
✅ Upload and search complete within expected time frames
✅ Data is correctly stored in Supabase
✅ Search results are relevant and ranked appropriately
✅ UI is responsive on all device sizes
✅ Error messages are clear and helpful

## Next Steps After Testing

1. Upload your actual debate case files
2. Test with real search queries from your debate workflow
3. Adjust search weights if needed (in `lib/search.ts`)
4. Consider adding features like:
   - Document management (view/delete uploaded files)
   - Advanced search filters
   - Export search results
   - User authentication for private documents
