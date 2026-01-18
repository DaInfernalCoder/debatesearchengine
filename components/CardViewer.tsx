'use client';

import type { SearchResult } from '@/types';

interface CardViewerProps {
  card: SearchResult | null;
  onClose: () => void;
}

export function CardViewer({ card, onClose }: CardViewerProps) {
  if (!card) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <p>Select a card to view its content</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">{card.title}</h2>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div
          className="card-content prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: card.html }}
        />
      </div>
    </div>
  );
}
