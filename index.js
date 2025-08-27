require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const bodyParser = require("body-parser");
const dns = require("dns");
const urlParser = require("url");

const urls = [];

app.use(cors());
app.use("/public", express.static(`${process.cwd()}/public`));
app.use(bodyParser.urlencoded({ extended: false }));

app.get("/", function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html");
});

app.get("/api/hello", function (req, res) {
  res.json({ greeting: "hello API" });
});

app.post("/api/shorturl", (req, res) => {
  const original_url = req.body.url;
  const parsedUrl = urlParser.parse(original_url);

  if (!/^https?:$/.test(parsedUrl.protocol)) {
    return res.json({ error: "invalid url" });
  }

  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) {
      return res.json({ error: "invalid url" });
    } else {
      const short_url = urls.length + 1;
      urls.push(original_url);
      res.json({ original_url, short_url });
    }
  });
});

app.get("/api/shorturl/:short_url", (req, res) => {
  const short = parseInt(req.params.short_url);
  const original_url = urls[short - 1];

  if (original_url) {
    res.redirect(original_url);
  } else {
    res.json({ error: "No short URL found for the given input" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
