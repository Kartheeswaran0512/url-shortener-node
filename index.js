// Node 12 compatible code
var express = require("express");
var app = express();

app.use(express.json());

// In-memory database
var urlDB = {};

// POST /shorten
app.post("/shorten", function (req, res) {
  var originalUrl = req.body.originalUrl;

  if (!originalUrl) {
    return res.status(400).json({ error: "URL required" });
  }

  var shortCode = Math.random().toString(36).substr(2, 6);
  var expiryTime = Date.now() + 10 * 60 * 1000; // 10 minutes

  urlDB[shortCode] = {
    originalUrl: originalUrl,
    clicks: 0,
    expiryTime: expiryTime
  };

  res.json({
    shortUrl: req.protocol + "://" + req.get("host") + "/" + shortCode
  });
});

// GET /:code → redirect
app.get("/:code", function (req, res) {
  var code = req.params.code;
  var data = urlDB[code];

  if (!data) {
    return res.status(404).send("❌ Link not found");
  }

  if (Date.now() > data.expiryTime) {
    return res.status(410).send("❌ Link expired");
  }

  data.clicks = data.clicks + 1;
  res.redirect(data.originalUrl);
});

// GET /stats/:code
app.get("/stats/:code", function (req, res) {
  var data = urlDB[req.params.code];

  if (!data) {
    return res.status(404).send("Not found");
  }

  res.json(data);
});

// IMPORTANT: Node 12 + Windows safe
app.listen(3000, function () {
  console.log("🚀 Server running on port 3000");
});
