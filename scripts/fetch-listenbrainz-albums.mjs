import fs from 'node:fs';
import path from 'node:path';

const username = 'grejprrik';
const endpoint = new URL(`https://api.listenbrainz.org/1/stats/user/${encodeURIComponent(username)}/release-groups`);
endpoint.searchParams.set('range', 'week');
endpoint.searchParams.set('count', '4');

const response = await fetch(endpoint, {
  headers: {
    'User-Agent': 'grejprrik.xyz/1.0 (https://grejprrik.xyz/)',
  },
});

if (!response.ok && response.status !== 204) {
  const text = await response.text();
  throw new Error(`ListenBrainz request failed: ${response.status} ${text}`);
}

const data = response.status === 204 ? {} : await response.json();
const albums = (data.payload?.release_groups || []).slice(0, 4).map(album => ({
  artist: album.artist_name || 'Unknown artist',
  name: album.release_group_name || 'Unknown album',
  listen_count: album.listen_count || 0,
  cover_art_url: album.caa_release_mbid
    ? `https://coverartarchive.org/release/${encodeURIComponent(album.caa_release_mbid)}/front-250`
    : null,
}));

const outDir = path.join(process.cwd(), 'listenbrainz');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'albums.json'), `${JSON.stringify({ albums }, null, 2)}\n`);

console.log(`Saved ${albums.length} weekly albums to listenbrainz/albums.json`);