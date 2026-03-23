import { NextRequest, NextResponse } from 'next/server';
import {
  searchArtist,
  getArtistWithTags,
  searchArtistsByTag,
  getArtistRecordings,
  getCoverArtUrl,
  shapeRecording,
  SimilarArtistResult,
} from '@/lib/musicbrainz';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { artist1, artist2 } = body as { artist1: string; artist2: string };

    if (!artist1?.trim() || !artist2?.trim()) {
      return NextResponse.json({ error: 'Both artist names are required' }, { status: 400 });
    }

    // 1. Search for both artists
    const a1 = await searchArtist(artist1);
    const a2 = await searchArtist(artist2);

    if (!a1) return NextResponse.json({ error: `Artist not found: ${artist1}` }, { status: 404 });
    if (!a2) return NextResponse.json({ error: `Artist not found: ${artist2}` }, { status: 404 });

    // 2. Get tags for both artists
    const artist1WithTags = await getArtistWithTags(a1.id);
    const artist2WithTags = await getArtistWithTags(a2.id);

    // 3. Aggregate and rank tags
    const tagScores: Record<string, number> = {};
    for (const t of artist1WithTags.tags) {
      tagScores[t.name] = (tagScores[t.name] ?? 0) + t.count;
    }
    for (const t of artist2WithTags.tags) {
      tagScores[t.name] = (tagScores[t.name] ?? 0) + t.count;
    }

    const topTags = Object.entries(tagScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    if (!topTags.length) {
      return NextResponse.json({ error: 'No common tags found for these artists' }, { status: 404 });
    }

    // 4. Search artists by each tag (sequential)
    const inputMbids = new Set([a1.id, a2.id]);
    const candidateMap: Map<string, { id: string; name: string; matchingTags: string[] }> = new Map();

    for (const tag of topTags) {
      const artists = await searchArtistsByTag(tag, 10);
      for (const artist of artists) {
        if (inputMbids.has(artist.id)) continue;
        if (candidateMap.has(artist.id)) {
          candidateMap.get(artist.id)!.matchingTags.push(tag);
        } else {
          candidateMap.set(artist.id, { id: artist.id, name: artist.name, matchingTags: [tag] });
        }
      }
    }

    // Sort by number of matching tags, take top 10
    const candidates = Array.from(candidateMap.values())
      .sort((a, b) => b.matchingTags.length - a.matchingTags.length)
      .slice(0, 10);

    // 5. Fetch recordings for each candidate (sequential)
    const results: SimilarArtistResult[] = [];

    for (const candidate of candidates) {
      const recordings = await getArtistRecordings(candidate.id, 2, 0);
      const tracks = [];

      for (const rec of recordings) {
        const releaseMbid = rec.releases?.[0]?.id ?? null;
        const coverArtUrl = releaseMbid ? await getCoverArtUrl(releaseMbid) : null;
        tracks.push(shapeRecording(rec, coverArtUrl));
      }

      results.push({
        mbid: candidate.id,
        name: candidate.name,
        matchingTags: candidate.matchingTags,
        tracks,
      });
    }

    return NextResponse.json({ topTags, artists: results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
