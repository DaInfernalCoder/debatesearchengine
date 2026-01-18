'use client';

import Link from 'next/link';
import { UploadZone } from '@/components/UploadZone';
import type { UploadResponse } from '@/types';
import { useState } from 'react';

export default function UploadPage() {
  const [lastUpload, setLastUpload] = useState<UploadResponse | null>(null);

  const handleUploadComplete = (response: UploadResponse) => {
    setLastUpload(response);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8">
          <Link href="/" className="text-blue-600 hover:text-blue-700 text-sm">
            &larr; Back to Search
          </Link>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Upload Debate Case
          </h1>
          <p className="text-gray-600 max-w-lg mx-auto">
            Upload a DOCX file containing debate cards. Cards should be separated by 
            Heading 2 style titles for proper splitting.
          </p>
        </div>

        <UploadZone onUploadComplete={handleUploadComplete} />

        {lastUpload?.success && (
          <div className="mt-8 text-center">
            <Link
              href="/"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white 
                         font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Search Cards
              <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        )}

        <div className="mt-16 p-6 bg-white rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Document Format Requirements
          </h2>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">&#x2713;</span>
              Use <strong>Heading 2</strong> style for card titles
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">&#x2713;</span>
              Bold, underline, and highlights will be preserved
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">&#x2713;</span>
              Only .docx files are accepted
            </li>
            <li className="flex items-start">
              <span className="text-yellow-500 mr-2">&#x26a0;</span>
              Use explicit Word highlights (not shading) for best results
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
