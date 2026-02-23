const http = require("http");
const https = require("https");
const { URL } = require("url");

const TARGET = "https://clob.polymarket.com";
const PORT = process.env.PORT || 8080;

http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "*",
    });
    return res.end();
  }

  const target = new URL(req.url, TARGET);
  const opts = {
    hostname: target.hostname,
    port: 443,
    path: target.pathname + target.search,
    method: req.method,
    headers: { ...req.headers, host: target.hostname },
  };
  delete opts.headers["x-forwarded-for"];

  const proxy = https.request(opts, (upstream) => {
    res.writeHead(upstream.statusCode, {
      ...upstream.headers,
      "Access-Control-Allow-Origin": "*",
    });
    upstream.pipe(res);
  });

  proxy.on("error", (e) => {
    res.writeHead(502);
    res.end(JSON.stringify({ error: e.message }));
  });

  req.pipe(proxy);
}).listen(PORT, () => console.log(`Proxy on :${PORT}`));