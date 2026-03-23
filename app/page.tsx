'use client';

import { useState } from 'react';
import MusicCard from '@/components/MusicCard';
import ArtistInput from '@/components/ArtistInput';
import SimilarResults from '@/components/SimilarResults';
import { TrackResult, SimilarArtistResult } from '@/lib/musicbrainz';

type Tab = 'random' | 'similar';

interface RandomData extends TrackResult {
  genre?: string;
}

interface SimilarData {
  topTags: string[];
  artists: SimilarArtistResult[];
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('random');

  const [randomData, setRandomData] = useState<RandomData | null>(null);
  const [randomLoading, setRandomLoading] = useState(false);
  const [randomError, setRandomError] = useState<string | null>(null);

  const [similarData, setSimilarData] = useState<SimilarData | null>(null);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [similarError, setSimilarError] = useState<string | null>(null);

  async function fetchRandom() {
    setRandomLoading(true);
    setRandomError(null);
    try {
      const res = await fetch('/api/random');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to fetch');
      setRandomData(data);
    } catch (err) {
      setRandomError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setRandomLoading(false);
    }
  }

  async function fetchSimilar(artist1: string, artist2: string) {
    setSimilarLoading(true);
    setSimilarError(null);
    try {
      const res = await fetch('/api/similar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artist1, artist2 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to fetch');
      setSimilarData(data);
    } catch (err) {
      setSimilarError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSimilarLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">RandMusic</h1>
          <p className="text-neutral-400">Discover music by chance or by taste</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-neutral-900 p-1 rounded-lg mb-8 max-w-xs mx-auto">
          <button
            onClick={() => setActiveTab('random')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'random'
                ? 'bg-purple-600 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Random Track
          </button>
          <button
            onClick={() => setActiveTab('similar')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'similar'
                ? 'bg-purple-600 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Similar Artists
          </button>
        </div>

        {/* Random Tab */}
        {activeTab === 'random' && (
          <div className="flex flex-col items-center gap-8">
            <button
              onClick={fetchRandom}
              disabled={randomLoading}
              className="px-8 py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white font-semibold text-lg rounded-xl transition-colors flex items-center gap-3"
            >
              {randomLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading...
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Surprise me
                </>
              )}
            </button>

            {randomError && (
              <div className="text-red-400 bg-red-900/20 border border-red-800 rounded-lg px-4 py-3 text-sm max-w-sm text-center">
                {randomError}
              </div>
            )}

            {randomData && !randomLoading && <MusicCard track={randomData} />}
          </div>
        )}

        {/* Similar Tab */}
        {activeTab === 'similar' && (
          <div className="flex flex-col items-center gap-8">
            <ArtistInput onSubmit={fetchSimilar} loading={similarLoading} />

            {similarError && (
              <div className="text-red-400 bg-red-900/20 border border-red-800 rounded-lg px-4 py-3 text-sm max-w-lg text-center w-full">
                {similarError}
              </div>
            )}

            {similarData && !similarLoading && (
              <SimilarResults topTags={similarData.topTags} artists={similarData.artists} />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
