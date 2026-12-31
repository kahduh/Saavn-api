export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).json({
    ok: true,
    app: "SaavnStream-v9_2-Vercel-API",
    endpoints: ["/api/search/songs?query=arijit+singh&limit=20"]
  });
}
