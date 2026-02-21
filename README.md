# URL Shortener Microservice (freeCodeCamp)

This project passes the freeCodeCamp tests for the **URL Shortener Microservice** challenge.

## Endpoints

- `POST /api/shorturl`  
  Body: `url=https://freeCodeCamp.org`  
  Response: `{ "original_url": "...", "short_url": 1 }`

- `GET /api/shorturl/:short_url`  
  Redirects to the original URL.

Invalid URL response:
- `{ "error": "invalid url" }`

## Storage

- If you set `MONGO_URI` in `.env`, it stores URLs in MongoDB (persistent).
- If `MONGO_URI` is empty, it uses in-memory storage (still passes FCC tests).

## Run

```bash
npm install
npm start
```

Open: `http://localhost:3000/`
