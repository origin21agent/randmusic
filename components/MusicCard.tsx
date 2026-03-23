'use client';

import { TrackResult } from '@/lib/musicbrainz';
import { useState } from 'react';

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

interface MusicCardProps {
  track: TrackResult & { genre?: string };
  compact?: boolean;
}

export default function MusicCard({ track, compact = false }: MusicCardProps) {
  const [imgError, setImgError] = useState(false);

  const placeholder = (
    <div className="flex items-center justify-center bg-neutral-800 text-neutral-400 font-bold text-2xl">
      {track.artistName.charAt(0).toUpperCase()}
    </div>
  );

  if (compact) {
    return (
      <div className="flex gap-3 items-center p-3 bg-neutral-900 rounded-lg">
        <div className="w-12 h-12 flex-shrink-0 rounded overflow-hidden">
          {track.coverArtUrl && !imgError ? (
            <img
              src={track.coverArtUrl}
              alt={track.albumTitle ?? track.title}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-12 h-12 flex items-center justify-center bg-neutral-800 text-neutral-400 font-bold rounded">
              {track.artistName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{track.title}</p>
          <p className="text-xs text-neutral-400 truncate">{track.artistName}</p>
          {track.albumTitle && (
            <p className="text-xs text-neutral-500 truncate">{track.albumTitle}</p>
          )}
        </div>
        {track.durationMs && (
          <span className="text-xs text-neutral-500 flex-shrink-0">{formatDuration(track.durationMs)}</span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-neutral-900 rounded-xl overflow-hidden max-w-sm w-full">
      <div className="w-full aspect-square">
        {track.coverArtUrl && !imgError ? (
          <img
            src={track.coverArtUrl}
            alt={track.albumTitle ?? track.title}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full">{placeholder}</div>
        )}
      </div>
      <div className="p-5">
        {track.genre && (
          <span className="inline-block text-xs font-medium text-purple-400 bg-purple-900/30 px-2 py-0.5 rounded-full mb-3 uppercase tracking-wider">
            {track.genre}
          </span>
        )}
        <h2 className="text-xl font-bold text-white mb-1 leading-tight">{track.title}</h2>
        <p className="text-neutral-300 font-medium mb-1">{track.artistName}</p>
        {track.albumTitle && <p className="text-neutral-500 text-sm mb-3">{track.albumTitle}</p>}
        {track.durationMs && (
          <p className="text-neutral-600 text-xs">{formatDuration(track.durationMs)}</p>
        )}
      </div>
    </div>
  );
}
