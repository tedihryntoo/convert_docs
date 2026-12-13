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

  // Optional Caddy HTTP Basic Auth; credentials stay server-side in Vercel env vars.
  const username = process.env.GOTENBERG_USERNAME;
  const password = process.env.GOTENBERG_PASSWORD;
  if (username && password) {
    headers.authorization = "Basic " + Buffer.from(username + ":" + password).toString("base64");
  }

  const upstream = transport.request(target, { method: "POST", headers }, (upstreamRes) => {
    const status = upstreamRes.statusCode || 502;
    const contentType = upstreamRes.headers["content-type"] || "";

    if (status < 200 || status >= 300) {
      let body = "";
      upstreamRes.setEncoding("utf8");
      upstreamRes.on("data", chunk => { body += chunk; });
      upstreamRes.on("end", () => {
        console.error("Gotenberg response:", status, contentType, body.slice(0, 1500));
        res.status(status).json({
          error: "Server konversi menolak permintaan (HTTP " + status + ").",
          source: "Gotenberg",
          detail: body.slice(0, 1000) || "Server tidak memberikan detail."
        });
      });
      return;
    }

    res.statusCode = status;
    if (contentType) res.setHeader("Content-Type", contentType);
    const disposition = upstreamRes.headers["content-disposition"];
    if (disposition) res.setHeader("Content-Disposition", disposition);
    upstreamRes.pipe(res);
  });

  upstream.on("error", (err) => {
    console.error("Gotenberg connection error:", err);
    if (!res.headersSent) res.status(502).json({ error: "Tidak dapat terhubung ke server konversi.", detail: err.message });
    else res.destroy(err);
  });

  req.pipe(upstream);
};

module.exports.config = { api: { bodyParser: false } };
