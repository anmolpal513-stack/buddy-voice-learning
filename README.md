# LearnPlay AI

LearnPlay AI is a voice-first AI learning companion designed for Indian school children aged 6–14, featuring **Buddy** the friendly red panda. Kids can listen to chapters, upload text-based notes, practice spoken answers in Hindi, English, or Hinglish, play chapter-grounded games (**Star Collector** and **True or False Dash**), and review progress with their parents.

---

## Quick Start

LearnPlay AI runs on **port 3000** and works out of the box **without any API key** (in local Demo mode).

### Option 1: Run Locally (Development)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Option 2: Run Locally (Production Build)

```bash
npm install
npm run build
npm start
```

### Option 3: Run with Docker Compose

```bash
docker compose up --build
```

To enable Live Gemini AI mode in Docker, pass your key via `.env` or environment variables:

```bash
GEMINI_API_KEY="your-key-here" docker compose up --build
```

### Health Check Endpoint

Verify the running server and active mode (`demo` or `live`):

```bash
curl http://localhost:3000/api/health
```

Returns JSON including `ok: true`, `status: "healthy"`, `mode` (`"demo"` or `"live"`), `model`, and the available API endpoints.

---

## Environment Variables

Copy `.env.example` to `.env` if you want to customize settings:

| Variable | Required? | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Optional | *(empty)* | Server-side Gemini API key. Leave blank to run in Demo mode. Never exposed to browser code. |
| `GEMINI_MODEL` | Optional | `gemini-4-hydrogen` | Gemini model name used on the server when `GEMINI_API_KEY` is provided. |
| `PORT` | Optional | `3000` | HTTP port for the Node.js server. |
| `APP_URL` | Optional | `http://localhost:3000` | Public base URL of the app. |

---

## Demo Mode vs Live AI Mode

- **Demo Mode (No API Key):** When `GEMINI_API_KEY` is unset or empty, the server automatically starts in Demo mode and displays a visible **Demo mode** badge in the header. All features work locally:
  - 3 original hand-written sample chapters (**Photosynthesis**, **Solar System**, **Water Cycle**) with 8–10 mixed-difficulty questions each.
  - PDF, TXT, and pasted-text note upload with local heading & keyword concept extraction.
  - Local semantic spoken-answer evaluation (handles synonyms, Hindi/English/Hinglish equivalents, partial answers, and unclear transcripts without marking unclear answers wrong).
  - Star Collector, True or False Dash, Session Results, weak-topic practice, Progress tracking, and Parent Corner.
- **Live AI Mode (With `GEMINI_API_KEY`):** All Gemini SDK calls run strictly on the Node.js server (`POST /api/lesson/explain`, `POST /api/quiz/generate`, `POST /api/answers/evaluate`, `POST /api/session/report`, `POST /api/chapters/extract`). Responses are schema-validated with Zod, grounded strictly in the active chapter text (with server-side `sourceExcerpt` verification), and multiple-choice questions are scored locally without unnecessary AI calls.

---

## Privacy Notes

- **Local storage only:** Custom chapters, recently studied history, stars/levels, session reports, and accessibility settings are stored strictly in the browser's `localStorage`. Parents can wipe all local learning history at any time from **Parent Corner -> Clear learning history**.
- **No raw voice recordings saved:** LearnPlay AI does not record, store, or upload raw audio files. Only recognized text transcripts (after user confirmation when unclear) are used to check answers.
- **Browser speech service notice:** Voice recognition uses the browser's built-in Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), which may route speech through the browser vendor's online speech service.
- **No unnecessary personal information:** The app does not require child accounts, names, phone numbers, or email addresses.
- **Parental Gate notice:** Parent Corner is protected by a simple arithmetic adult gate labeled *"Prototype gate. Production requires verified parental consent."*

---

## Known Limitations

- **Browser speech support varies:** Web Speech API (`SpeechRecognition` and `SpeechSynthesis`) works best in Chromium-based browsers (Chrome, Edge). Unsupported browsers or denied microphone permissions gracefully show a friendly message and provide full text and button input fallbacks.
- **Installed TTS voices:** Spoken Hindi (`hi-IN`) and Indian English (`en-IN`) playback depends on the text-to-speech voices installed on the device/OS. When a matching voice is unavailable, Buddy displays the full text along with a gentle notice instead of failing silently.
- **Language selection before listening:** Choose Hindi, English, or Hinglish before tapping the microphone; mid-sentence automatic language switching is not supported.
- **Text-based PDFs only:** Scanned image-only PDFs are not supported (no image OCR). Uploading a scanned PDF displays a clear message prompting the user to paste text or upload a text-based PDF (max 10 MB, max 50 pages).
- **Audio autoplay rules:** Browser autoplay policies require a user tap (*"Tap to meet Buddy"*) before voice or chimes begin.
- **Prototype adult gate:** The maths question protecting Parent Corner is a prototype gate; a production deployment serving minors should implement verified parental consent.
