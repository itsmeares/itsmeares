const KOITO = "https://music.itsmeares.com";
const MAX_COVER_BYTES = 400_000;

export function ago(uts, nowMs = Date.now()) {
  const m = Math.max(1, Math.round((nowMs - uts * 1000) / 60_000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h} ${h === 1 ? "hour" : "hours"} ago`;
  const d = Math.round(h / 24);
  return `${d} days ago`;
}

async function get(path, f) {
  const res = await f(`${KOITO}/apis/web/v1/${path}`);
  if (!res.ok) throw new Error(`koito ${res.status} on ${path}`);
  return res.json();
}

export async function fetchKoito(f = fetch, nowMs = Date.now()) {
  const [listen] = (await get("listens?period=all_time&limit=1", f)).items;
  if (!listen) throw new Error("koito returned no listens");
  const track = await get(`track/${listen.track.id}`, f);
  const album = track.album_id ? await get(`album/${track.album_id}`, f) : null;
  const started = Date.parse(listen.time);
  // Koito gets no live "now playing" updates, so work it out from the start time and the track length.
  const nowPlaying = nowMs < started + track.duration * 1000;
  return {
    name: track.title,
    artist: track.artists.map((a) => a.name).join(", "),
    album: album?.title ?? "",
    nowPlaying,
    ago: nowPlaying ? "" : ago(started / 1000, nowMs),
    cover: track.image?.large ? await fetchCover(KOITO + track.image.large, f) : null,
  };
}

export async function fetchTopAlbums(f = fetch) {
  // Koito's "month" is the last 30 days, not the calendar month.
  const [stats, top] = await Promise.all([get("stats?period=month", f), get("top/albums?period=month&limit=5", f)]);
  const albums = await Promise.all(top.items.map(async ({ item }) => ({
    plays: item.listen_count,
    cover: item.image?.medium ? await fetchCover(KOITO + item.image.medium, f) : null,
  })));
  return { plays: stats.listen_count, albums };
}

async function fetchCover(url, f) {
  try {
    const res = await f(url);
    if (!res.ok) return null;
    const mime = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length <= MAX_COVER_BYTES ? { mime, buf } : null;
  } catch {
    return null;
  }
}
