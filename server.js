const http = require("http");
const https = require("https");

const TARGET = "royal-shape-05ea.150947.workers.dev";
const PORT = process.env.PORT || 10000;

const server = http.createServer((req, res) => {
  if (req.url === "/healthz") {
    res.writeHead(200);
    return res.end("OK");
  }

  const headers = { ...req.headers };

  delete headers.connection;
  delete headers["keep-alive"];
  delete headers["proxy-authorization"];
  delete headers["proxy-authenticate"];
  delete headers.upgrade;

  headers.host = TARGET;
  headers["x-forwarded-host"] = "hacbrd.jo3.org";
  headers["x-forwarded-proto"] = "https";

  const proxy = https.request({
    hostname: TARGET,
    port: 443,
    path: req.url,
    method: req.method,
    headers
  }, (response) => {
    const responseHeaders = { ...response.headers };

    if (responseHeaders.location) {
      responseHeaders.location =
        responseHeaders.location.replace(
          `https://${TARGET}`,
          "https://hacbrd.jo3.org"
        );
    }

    res.writeHead(response.statusCode, responseHeaders);
    response.pipe(res);
  });

  proxy.on("error", (err) => {
    console.error(err);
    if (!res.headersSent) {
      res.writeHead(502);
    }
    res.end("Proxy error");
  });

  req.pipe(proxy);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Proxy running on port ${PORT}`);
});
