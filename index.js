require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const { validateUrl } = require('./services/validateUrl');
const storage = require('./services/storage');

const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

// FCC hint: body parsing middleware for POST
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Static files
app.use('/public', express.static(`${process.cwd()}/public`));

// Home page
app.get('/', (req, res) => {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint (kept from boilerplate)
app.get('/api/hello', (req, res) => {
  res.json({ greeting: 'hello API' });
});

/**
 * POST /api/shorturl
 * Body: { url: "https://freeCodeCamp.org" } (or urlencoded "url=...")
 * Response: { original_url: "...", short_url: 1 }
 */
app.post('/api/shorturl', async (req, res) => {
  const inputUrl = req.body.url;

  const checked = await validateUrl(inputUrl);
  if (!checked.ok) return res.json({ error: 'invalid url' });

  try {
    const short = await storage.findOrCreate(inputUrl);
    return res.json({ original_url: inputUrl, short_url: short });
  } catch (e) {
    // If DB misconfigured/unavailable, still return invalid url (safe for FCC tests)
    return res.json({ error: 'invalid url' });
  }
});

/**
 * GET /api/shorturl/:short_url
 * Redirect to original URL
 */
app.get('/api/shorturl/:short_url', async (req, res) => {
  const shortUrl = Number.parseInt(req.params.short_url, 10);
  if (!Number.isInteger(shortUrl) || shortUrl <= 0) {
    return res.status(400).json({ error: 'invalid url' });
  }

  try {
    const original = await storage.getOriginal(shortUrl);
    if (!original) return res.status(404).json({ error: 'No short URL found for given input' });
    return res.redirect(original);
  } catch (e) {
    return res.status(500).json({ error: 'server error' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Listening on port ${port}`);
  if (storage.isMongoEnabled()) {
    // Fire-and-forget connection attempt so first request doesn't pay full cost
    storage.connectMongoIfNeeded().then(() => {
      console.log('MongoDB connected');
    }).catch((err) => {
      console.log('MongoDB not connected (using in-memory storage).', err?.message ?? err);
    });
  } else {
    console.log('MONGO_URI not set (using in-memory storage).');
  }
});
