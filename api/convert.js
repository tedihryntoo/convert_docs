const https = require("https");
const http = require("http");

module.exports = (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Metode tidak diizinkan." });
  }

  const base = process.env.GOTENBERG_URL;
  if (!base) return res.status(500).json({ error: "GOTENBERG_URL belum diatur di Vercel." });

  let target;
  try {
    target = new URL("/forms/libreoffice/convert", base);
  } catch {
    return res.status(500).json({ error: "Alamat server konversi tidak valid." });
  }

  const transport = target.protocol === "https:" ? https : http;
  const headers = { "content-type": req.headers["content-type"] };
  if (req.headers["content-length"]) headers["content-length"] = req.headers["content-length"];

  const upstream = transport.request(target, { method: "POST", headers }, (upstreamRes) => {
    res.statusCode = upstreamRes.statusCode || 502;
    const contentType = upstreamRes.headers["content-type"];
    const disposition = upstreamRes.headers["content-disposition"];
    if (contentType) res.setHeader("Content-Type", contentType);
    if (disposition) res.setHeader("Content-Disposition", disposition);
    upstreamRes.pipe(res);
  });

  upstream.on("error", (err) => {
    if (!res.headersSent) res.status(502).json({ error: "Tidak dapat terhubung ke server konversi.", detail: err.message });
    else res.destroy(err);
  });

  req.pipe(upstream);
};
