import { NextResponse } from 'next/server';
import { searchRecordingsByTag, getCoverArtUrl, shapeRecording } from '@/lib/musicbrainz';

const GENRE_POOL = [
  'rock', 'pop', 'jazz', 'electronic', 'hip-hop', 'r&b',
  'country', 'blues', 'folk', 'metal', 'punk', 'reggae', 'soul', 'indie',
  'alternative', 'latin', 'ambient', 'funk', 'classical', 'disco',
];

export async function GET() {
  try {
    const genre = GENRE_POOL[Math.floor(Math.random() * GENRE_POOL.length)];
    const offset = Math.floor(Math.random() * 100);
    const recordings = await searchRecordingsByTag(genre, 10, offset);

    if (!recordings.length) {
      return NextResponse.json({ error: 'No recordings found' }, { status: 404 });
    }

    const rec = recordings[Math.floor(Math.random() * recordings.length)];
    const releaseMbid = rec.releases?.[0]?.id ?? null;
    const coverArtUrl = releaseMbid ? await getCoverArtUrl(releaseMbid) : null;
    const track = shapeRecording(rec, coverArtUrl);

    return NextResponse.json({ ...track, genre });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
