<div align="center">

# AV'S AI

An all-in-one Google AI starter that combines Gemini chat, image and video analysis,
Google Custom Search, and browser voice input.

</div>

## Features

- Gemini-powered text chat
- Image and video-frame analysis
- Google Custom Search for web-grounded answers
- Browser speech-to-text and text-to-speech
- Server-side API key handling

## Run locally

```bash
npm install
cp .env.example .env
npm start
```

Open `http://localhost:3000`.

Configure these environment variables:

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Google AI Studio API key |
| `GOOGLE_API_KEY` | Google Custom Search API key |
| `GOOGLE_CX` | Programmable Search Engine ID |

Without search credentials, the app still works as a Gemini chat and multimodal assistant.

## Deploy to Railway

1. Create a Railway project from this GitHub repository.
2. Set `GEMINI_API_KEY` in the service variables. Add `GOOGLE_API_KEY` and
   `GOOGLE_CX` to enable web search.
3. In the service's **Networking** settings, generate a public domain.

Railway builds the Node app and starts it with `npm start`. The API keys stay
in Railway's service variables; do not commit them to the repository.

## API

- `POST /api/chat` with `{ "message": "..." }`
- `POST /api/analyze` with `{ "kind": "image"|"video", "mimeType": "...", "data": "base64" }`
- `POST /api/search` with `{ "query": "..." }`
The AV's AI Link — an all-in-one Google AI app for chat, image/video analysis, search, and voice.
