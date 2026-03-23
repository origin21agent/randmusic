export interface TrackResult {
  recordingId: string;
  title: string;
  artistName: string;
  artistMbid: string;
  albumTitle: string | null;
  releaseMbid: string | null;
  coverArtUrl: string | null;
  durationMs: number | null;
}

export interface SimilarArtistResult {
  mbid: string;
  name: string;
  matchingTags: string[];
  tracks: TrackResult[];
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let lastRequestTime = 0;

async function mbFetch(path: string): Promise<unknown> {
  const elapsed = Date.now() - lastRequestTime;
  if (elapsed < 1100) await delay(1100 - elapsed);
  lastRequestTime = Date.now();

  const res = await fetch(`https://musicbrainz.org/ws/2${path}`, {
    headers: {
      'User-Agent': 'RandMusic/1.0 (randmusic-app)',
      Accept: 'application/json',
    },
  });
  if (!res.ok) throw new Error(`MusicBrainz error: ${res.status}`);
  return res.json();
}

function escapeLucene(name: string): string {
  return name.replace(/[+\-&|!(){}[\]^"~*?:\\]/g, '\\$&');
}

export async function searchArtist(name: string): Promise<{ id: string; name: string } | null> {
  const escaped = escapeLucene(name);
  const data = (await mbFetch(`/artist?query=artist:"${encodeURIComponent(escaped)}"&fmt=json&limit=1`)) as {
    artists?: { id: string; name: string }[];
  };
  return data.artists?.[0] ?? null;
}

export async function getArtistWithTags(mbid: string): Promise<{ id: string; name: string; tags: { name: string; count: number }[] }> {
  const data = (await mbFetch(`/artist/${mbid}?inc=tags&fmt=json`)) as {
    id: string;
    name: string;
    tags?: { name: string; count: number }[];
  };
  return { id: data.id, name: data.name, tags: data.tags ?? [] };
}

interface MBRecording {
  id: string;
  title: string;
  length?: number;
  'artist-credit'?: { name?: string; artist?: { id: string; name: string } }[];
  releases?: { id: string; title: string }[];
}

export async function getArtistRecordings(mbid: string, limit = 5, offset = 0): Promise<MBRecording[]> {
  const data = (await mbFetch(`/recording?query=arid:${mbid}&fmt=json&limit=${limit}&offset=${offset}`)) as {
    recordings?: MBRecording[];
  };
  return data.recordings ?? [];
}

export async function searchArtistsByTag(tag: string, limit = 10): Promise<{ id: string; name: string }[]> {
  const escaped = escapeLucene(tag);
  const data = (await mbFetch(`/artist?query=tag:${encodeURIComponent(escaped)}&fmt=json&limit=${limit}`)) as {
    artists?: { id: string; name: string }[];
  };
  return data.artists ?? [];
}

export async function searchRecordingsByTag(tag: string, limit = 10, offset = 0): Promise<MBRecording[]> {
  const escaped = escapeLucene(tag);
  const data = (await mbFetch(`/recording?query=tag:${encodeURIComponent(escaped)}&fmt=json&limit=${limit}&offset=${offset}`)) as {
    recordings?: MBRecording[];
  };
  return data.recordings ?? [];
}

export async function getCoverArtUrl(releaseMbid: string): Promise<string | null> {
  try {
    const url = `https://coverartarchive.org/release/${releaseMbid}/front`;
    const res = await fetch(url, { method: 'HEAD' });
    if (res.ok || res.status === 307 || res.redirected) {
      return url;
    }
    return null;
  } catch {
    return null;
  }
}

export function shapeRecording(rec: MBRecording, coverArtUrl: string | null): TrackResult {
  const artistCredit = rec['artist-credit']?.[0];
  const artistName = artistCredit?.name ?? artistCredit?.artist?.name ?? 'Unknown Artist';
  const artistMbid = artistCredit?.artist?.id ?? '';
  const release = rec.releases?.[0];

  return {
    recordingId: rec.id,
    title: rec.title,
    artistName,
    artistMbid,
    albumTitle: release?.title ?? null,
    releaseMbid: release?.id ?? null,
    coverArtUrl,
    durationMs: rec.length ?? null,
  };
}
