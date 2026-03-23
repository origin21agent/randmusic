'use client';

import { SimilarArtistResult } from '@/lib/musicbrainz';
import MusicCard from './MusicCard';

interface SimilarResultsProps {
  topTags: string[];
  artists: SimilarArtistResult[];
}

export default function SimilarResults({ topTags, artists }: SimilarResultsProps) {
  return (
    <div className="w-full space-y-6">
      {topTags.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-neutral-400 text-sm">Common tags:</span>
          {topTags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 bg-purple-900/40 text-purple-300 text-sm rounded-full border border-purple-700/50"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {artists.map((artist) => (
          <div key={artist.mbid} className="bg-neutral-900 rounded-xl p-4 space-y-3">
            <div>
              <h3 className="text-lg font-bold text-white">{artist.name}</h3>
              <div className="flex flex-wrap gap-1 mt-1">
                {artist.matchingTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-neutral-800 text-neutral-400 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            {artist.tracks.length > 0 && (
              <div className="space-y-2">
                {artist.tracks.map((track) => (
                  <MusicCard key={track.recordingId} track={track} compact />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
