'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { SearchBar } from '@/components/SearchBar';
import { CardList } from '@/components/CardList';
import { CardViewer } from '@/components/CardViewer';
import type { SearchResult, SearchResponse } from '@/types';

export default function SearchPage() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedCard, setSelectedCard] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data: SearchResponse | { error: string } = await response.json();

      if ('error' in data) {
        setError(data.error);
        setResults([]);
      } else {
        setResults(data.results);
        setSelectedCard(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCardSelect = useCallback((card: SearchResult) => {
    setSelectedCard(card);
  }, []);

  const handleCloseViewer = useCallback(() => {
    setSelectedCard(null);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Debate Card Search</h1>
          <Link
            href="/upload"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg 
                       hover:bg-blue-700 transition-colors"
          >
            Upload Document
          </Link>
        </div>
      </header>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        {/* Results Layout */}
        {hasSearched && (
          <div className="flex gap-6">
            {/* Results List */}
            <div className={`${selectedCard ? 'w-1/3' : 'w-full max-w-2xl mx-auto'} transition-all duration-300`}>
              <div className="mb-4 text-sm text-gray-500">
                {results.length} result{results.length !== 1 ? 's' : ''} found
              </div>
              <CardList
                results={results}
                onCardSelect={handleCardSelect}
                selectedCardId={selectedCard?.id}
              />
            </div>

            {/* Card Viewer */}
            {selectedCard && (
              <div className="flex-1 bg-white rounded-lg border border-gray-200 shadow-sm sticky top-4 h-[calc(100vh-12rem)] overflow-hidden">
                <CardViewer card={selectedCard} onClose={handleCloseViewer} />
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!hasSearched && (
          <div className="text-center py-16">
            <svg
              className="mx-auto h-16 w-16 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <h2 className="mt-4 text-xl font-medium text-gray-900">
              Search Debate Cards
            </h2>
            <p className="mt-2 text-gray-500 max-w-md mx-auto">
              Enter a keyword or concept to search across all your debate cards. 
              Try &quot;US Canada trade&quot; or &quot;climate change impacts&quot;.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
