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

## Deploy to Google Cloud Run

1. Install and initialize the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install)
   and select a Google Cloud project with billing enabled.
2. From the repository directory, deploy the app:

   ```bash
   gcloud run deploy avs-ai --source . --region us-central1 --allow-unauthenticated
   ```

3. In Google Cloud Console, open the deployed Cloud Run service and add
   `GEMINI_API_KEY` under **Edit and deploy new revision → Variables & Secrets**.
   Add `GOOGLE_API_KEY` and `GOOGLE_CX` there to enable web search.
4. The service URL shown in Cloud Run is the public app link.

Keep API keys in Cloud Run variables or Secret Manager; never commit them.
Because the app is public, apply API quotas and billing alerts to your Google
AI/Search keys.

## Android app / Google Play

The `android/` directory contains an Android WebView app for AV'S AI. Deploy
the site to Cloud Run first, then add this line to `android/gradle.properties`
with your service URL:

```properties
webAppUrl=https://YOUR-CLOUD-RUN-SERVICE.run.app
```

Open `android/` in Android Studio, sync, and use
**Build → Generate Signed Bundle / APK** to create an Android App Bundle.
Create and keep the upload key private; it is not included here.

Upload the signed `.aab` in Play Console and complete the store listing,
content rating, privacy policy, and testing requirements. Google assigns the
Play Store link after review and publication.

## API

- `POST /api/chat` with `{ "message": "..." }`
- `POST /api/analyze` with `{ "kind": "image"|"video", "mimeType": "...", "data": "base64" }`
- `POST /api/search` with `{ "query": "..." }`
