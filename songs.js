const UPSTREAMS = [
  "https://jiosavan-api-with-playlist.vercel.app",
  "https://saavnapi-nine.vercel.app",
  "https://jiosaavn-api-privatecvc2.vercel.app",
  "https://jiosaavn-api2-eight.vercel.app"
];

function extractList(json) {
  if (!json) return [];
  if (Array.isArray(json)) return json;
  if (json.data && Array.isArray(json.data.results)) return json.data.results;
  if (json.data && json.data.songs && Array.isArray(json.data.songs.results)) return json.data.songs.results;
  if (Array.isArray(json.results)) return json.results;
  if (Array.isArray(json.songs)) return json.songs;
  return [];
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const query = String((req.query && (req.query.query || req.query.q)) || "").trim();
  const limit = Math.min(40, Math.max(1, Number((req.query && req.query.limit) || 20)));

  if (!query) {
    return res.status(400).json({ success: false, error: "query required", data: { results: [] } });
  }

  const eq = encodeURIComponent(query);
  for (const base of UPSTREAMS) {
    const urls = [
      `${base}/api/search/songs?query=${eq}&page=0&limit=${limit}`,
      `${base}/search/songs?query=${eq}&limit=${limit}`,
      `${base}/result?query=${eq}`
    ];
    for (const url of urls) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 5500);
        const r = await fetch(url, { signal: ctrl.signal });
        clearTimeout(tid);
        if (!r.ok) continue;
        const json = await r.json();
        const list = extractList(json);
        if (list.length) {
          res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
          return res.status(200).json({
            success: true,
            source: base,
            data: { total: list.length, results: list.slice(0, limit) }
          });
        }
      } catch (_) {}
    }
  }

  return res.status(200).json({
    success: false,
    source: "none",
    data: { total: 0, results: [] }
  });
}
