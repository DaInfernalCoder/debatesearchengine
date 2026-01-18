'use client';

import type { SearchResult } from '@/types';

interface CardListProps {
  results: SearchResult[];
  onCardSelect: (card: SearchResult) => void;
  selectedCardId?: string;
}

function truncateText(text: string, maxLength: number = 200): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

export function CardList({ results, onCardSelect, selectedCardId }: CardListProps) {
  if (results.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No results found. Try a different search query.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((card) => (
        <button
          key={card.id}
          onClick={() => onCardSelect(card)}
          className={`w-full text-left p-4 rounded-lg border transition-colors duration-150
            ${selectedCardId === card.id
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }
          `}
        >
          <h3 className="font-semibold text-gray-900 mb-1">{card.title}</h3>
          <p className="text-sm text-gray-600 line-clamp-2">
            {truncateText(card.text)}
          </p>
          {card.combined_score !== undefined && (
            <div className="mt-2 flex gap-3 text-xs text-gray-400">
              {card.keyword_score !== undefined && card.keyword_score > 0 && (
                <span>Keyword: {(card.keyword_score * 100).toFixed(0)}%</span>
              )}
              {card.semantic_score !== undefined && card.semantic_score > 0 && (
                <span>Semantic: {(card.semantic_score * 100).toFixed(0)}%</span>
              )}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
