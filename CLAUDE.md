# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Test bed for Google's `gemini-live-duplex-1` (full-duplex voice/video model, released 2026-12-16) as a voice-controlled live agent over **WebRTC**. The repo is at the skeleton stage: `index.js` is empty, and no architecture has been committed yet.

## Code style

- No code comments.
- Keep code as simple as possible.
- DRY: extract shared logic instead of repeating it.
- Modular: small single-purpose modules.

## Commands

- `npm run dev` runs `index.js` under nodemon. `npm start` runs it with plain node.
- No build, lint or test tooling exists yet.
- Node 22 is in use, so built-in `fetch` and `--env-file` are available.

**Known bug:** both scripts put `--env-file .env` *after* `index.js`, so Node passes it to the script as an argument and `.env` is never loaded. The correct form is `node --env-file=.env index.js`. With nodemon, use `nodemon --exec "node --env-file=.env" index.js`. `dotenv` is installed but unnecessary once this is fixed.

Env: `.env` (gitignored) holds `GEMINI_API_KEY`. `example.env` is the template and is currently empty.

## Gemini Live Duplex 1: facts that drive the design

Source: https://aistudio.google.com/docs/live-api/duplex and https://aistudio.google.com/docs/live-api/live-interactions. The API is v1beta, so re-check these pages when something fails.

- **It uses the Live Interactions API, not `BidiGenerateContent`.** The base URL is `https://generativelanguage.googleapis.com/v1beta`.
- **The server sets up the session; the browser connects directly to Gemini.**
  1. `POST /interactions` with header `x-goog-api-key`. The body holds `model`, `store: false` (required), a top-level `system_instruction` and `tools`, and `generation_config.{thinking_level, speech_config}`. Valid `thinking_level` values are `low`, `medium` and `high`; `minimal` is rejected. Voice config looks like `[{voice:"Fola", language:"en-US"}]`. The response contains `id`.
  2. `POST /interactions/{id}/auth_tokens` returns `auth_token` and `expires_at`. The default TTL is 30 minutes. Revoke with `DELETE …/auth_tokens/{hex}`.
  3. The browser receives only `{ interactionId, authToken }` and must never get the API key.
- **WebRTC handshake:** `POST /interactions/{id}:webrtc?auth_token=…` with the JSON body `{ "offer_sdp": "<sdp>" }`. The response field is believed to be `answer_sdp`, but this is unverified because the docs only show the SDK's `InteractionWebRTCTransport`.
- **Audio** travels as native WebRTC tracks; use `getUserMedia` with `echoCancellation`, `noiseSuppression` and `autoGainControl`. The server rejects the `input.audio.*` events on the data channel. Mute by setting `track.enabled = false`.
- **The data channel is named `"events"`.**
  - Server to client: `interaction.connected`, `interaction.status_update`, `interaction.requires_reconnection`, `interaction.completed`, `output.transcript.{start,delta,stop}` (with `source` set to `user` or `model`; skip `transcription_type: "interim"`), `function_call` (`call_id`, `name`, `arguments`) and `error`. Ignore unknown `step.*` events.
  - Client to server: `function_result` (`call_id`, `name`, `is_error`, `result`), `interaction.complete`, `interaction.cancel` and `input.video.append` (JPEG under about 48 KiB).
- **Things that are not possible:**
  - No mid-session text input.
  - No manual VAD or push-to-talk.
  - No `output.interrupted` event.
  - With token auth, `interaction.update` is rejected and nothing can be reconfigured mid-session, so everything must be set at creation.
  - If a session starts audio-only, video can't be added by renegotiation; send JPEG frames over the data channel instead.
- **Lifecycle:**
  - A session idle for 60 s terminates.
  - On `interaction.requires_reconnection`, do a fresh `:webrtc` exchange with the same interaction id and token, keeping the local tracks alive.
  - Tools should return in under about 15–20 s.
- **Quotas:** the free tier allows 1 concurrent session and about 5 requests per day, so every test connection is expensive. Avoid creating sessions in loops or automated tests.
