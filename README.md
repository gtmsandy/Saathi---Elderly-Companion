# 🌼 Saathi — *A Familiar Day, Together*

> **SIH26003 Prototype** · Offline-first, tablet-friendly cognitive games, daily reminders, and a bilingual **Hindi & English** voice companion built for older adults with memory loss and the families who care for them.

---

## 📖 The Story Behind Saathi

Imagine **Asha**, an older adult starting her morning on a tablet at home.  
She doesn't want timers ticking down, punishing error sounds, or cluttered menus. She wants a calm morning companion that speaks gently in Hindi or English, reminds her when it is time for medicine or water, and offers a few familiar moments of practice.

Meanwhile, her family member across town opens Saathi on their phone or laptop, enters one **Sharing ID**, and immediately sees **only what they need**—activity trends, reminder management, and their shared companion conversation—without patient-game clutter.

```mermaid
flowchart LR
    A["🌼 Patient Tablet<br/>My Day · Games · Voice"] -->|1. Tap Enable ID sharing| B["☁️ Saathi Sync API<br/>SQLite locally / Netlify Blobs online"]
    B -->|2. Join with SAATHI-... ID| C["🩺 Joined Family View<br/>Caregiver · Companion · Settings"]
    A <-->|Talk or type in Hindi / English| D["🤖 Groq AI + Voice<br/>Qwen3.8 Chat · Whisper ASR · Lekha/Rishi TTS"]
    C <-->|Shared conversation & reminders| B
```

---

## ✨ What a Day with Saathi Looks Like

### 1. Calm, Adaptive Cognitive Practice *(No Timers, No Shame)*
Every session has **3 untimed rounds** across four familiar domains, adapting smoothly between **Levels 1–3** using an online beta-binomial mastery estimate in [`core.js`](./core.js):

| Domain | What Asha Plays | What It Gently Exercises |
| --- | --- | --- |
| 🧺 **Memory basket** | Preview everyday objects (mango, lotus, tea, kite, rhino, flower, bamboo) and recall what was shown | Short-term visual recall |
| 🔎 **Find the fruit** | Tap every matching target inside a calm grid | Visual attention & scanning |
| 🪴 **Daily steps** | Arrange 3 familiar steps (waking up, making tea, watering a plant) in order | Daily routine sequencing |
| 🧩 **Pattern garden** | Complete a repeating object pattern | Pattern & object recognition |

### 2. Bilingual Hindi & English Voice Companion
In **Talk with Saathi**, an older adult can **speak or type naturally in Hindi or English**—even typing Hindi while the interface is set to English—and receive calm, respectful replies read aloud automatically:

- **Reasoning & Chat:** Powered by **Groq** (`qwen/qwen3.8-27b` by default, with automatic model fallback via `/v1/models`) or any local `llama.cpp`-compatible server (`LLAMA_URL`).
- **Voice Input (ASR):** Uses **Groq Whisper** (`whisper-large-v3-turbo`) for 16 kHz WAV audio in Hindi and English, with optional Bhashini or browser `SpeechRecognition` fallback.
- **Voice Output (TTS):** Uses built-in macOS **Lekha** (`hi`) and **Rishi** (`en`) voices locally via [`tts.js`](./tts.js), optional Bhashini TTS, bundled offline Hindi `.wav` clips in [`voice/`](./voice), and browser `speechSynthesis` fallback.
- **Safety First:** Built-in guardrails in [`companion-core.js`](./companion-core.js) keep Saathi honest about being AI, block medical diagnoses or medication changes, catch urgent falls from height immediately (`urgentFallReply`), and only include today's reminders when explicitly opted in.

### 3. One Sharing ID, Two Tailored Experiences
- **On the patient's device:** Full 5-tab layout (**My day**, **Companion**, **Games**, **Caregiver**, **Settings**). Tapping **Enable ID sharing** publishes the space under a 128-bit `SAATHI-...` ID.
- **When a family member joins:** Entering that Sharing ID under **Join an existing shared space** opens a **streamlined 3-tab Family View** (**Caregiver**, **Companion**, **Settings**) with:
  - Per-domain averages, recent session log, and a cautious **6-day real-play activity trend** (explicitly non-diagnostic, isolated from synthetic demo data).
  - Remote **reminder management** (medicine, hydration, activity, appointments) with optional Hindi/English translations.
  - A simplified **Settings** screen focused on sync status, copying the Sharing ID, leaving the shared space, or issuing a **one-use, 7-day read-only health-worker invite**.

### 4. Offline-First by Design
After the first load, [`sw.js`](./sw.js) caches the app shell and bundled Hindi audio clips (`voice/*.wav`), while `localStorage` keeps games, reminders, and chats usable offline. When connectivity returns, [`mergeData`](./core.js) reconciles sessions, reminder tombstones, daily checks, and chat-clear cutoffs across devices.

---

## 🚀 Quick Start (Local with Groq)

Requires **Node.js 24+** (`node:sqlite` and `process.loadEnvFile` are built in).

1. **Create your `.env` file** from [`.env.example`](./.env.example) and paste a free API key from [Groq Console](https://console.groq.com/keys):
   ```sh
   cp .env.example .env
   ```
   ```env
   GROQ_API_KEY=gsk_your_key_here
   GROQ_MODEL=qwen/qwen3.8-27b
   GROQ_ASR_MODEL=whisper-large-v3-turbo
   ```
2. **Start the server:**
   ```sh
   npm start
   ```
3. **Open in your browser:**  
   Visit `http://127.0.0.1:4173`

> [!TIP]
> **Testing on two devices locally:** Tap **Enable ID sharing** in **Settings** on Device 1, copy the `SAATHI-...` ID, then open `http://127.0.0.1:4173` in another browser/profile and paste it under **Join an existing shared space** to try the streamlined Family View.

*(Optional local offline LLM)*: You can still run `llama-server` locally instead of Groq by setting `LLAMA_URL=http://127.0.0.1:8080`:
```sh
llama-server -hf Qwen/Qwen3-4B-GGUF:Q4_K_M --host 127.0.0.1 --port 8080 -c 4096 -ngl 99 --no-webui
```

---

## 🏗️ Architecture & Project Map

```text
SIH-Saathi/
├── index.html & styles.css      # Zero-dependency editorial, high-contrast tablet UI
├── app.js                       # Patient, Companion, Games, Caregiver, Joined & Settings views
├── core.js                      # Adaptive difficulty (nextLevel), trends, voice intents, CRDT merge
├── sw.js & manifest.webmanifest # Offline PWA cache + bundled Hindi prompt playback
├── voice/                       # 16 pre-rendered offline Hindi WAV prompts (+ generate.py)
├── server.js & data-core.js     # Node 24 HTTP server, .env loader, validation, node:sqlite store
├── companion.js & companion-core.js # Groq / llama.cpp chat + Whisper ASR + safety guardrails
├── tts.js & bhashini.js         # Free local macOS Lekha/Rishi WAV TTS + optional Bhashini client
├── build.js                     # Copies browser assets into dist/ for static/Netlify publishing
└── netlify/functions/api.mjs    # Serverless /api/* handler backed by @netlify/blobs
```

---

## 🧪 Tests & Deployment

### Running Checks
- **Core, Groq, TTS & sync tests** (zero external dependencies):
  ```sh
  node --test test.js companion.test.js
  ```
- **Full suite including Netlify Blobs tests** (install dependencies first):
  ```sh
  npm ci
  npm test
  ```
- **Build browser bundle (`dist/`):**
  ```sh
  npm run build
  ```

### Netlify Deployment
[`netlify.toml`](./netlify.toml) builds browser assets into `dist/` and deploys [`netlify/functions/api.mjs`](./netlify/functions/api.mjs) using `@netlify/blobs`.
- Deploy via a Git-connected Netlify site or Netlify CLI with Functions enabled (drag-and-drop `dist/` alone will not include `/api/*`).
- Set `GROQ_API_KEY` (and optional `GROQ_MODEL`, `GROQ_ASR_MODEL`, or `BHASHINI_*` variables) in **Netlify Environment Variables**—never in browser code.
- Verify deployment by visiting `/api/companion/status` (`model: true` confirms the function and AI key are active).

---

## ⚠️ Prototype Boundaries & Responsibility

| Area | Current Prototype Scope |
| --- | --- |
| **Clinical scope** | Cognitive games, companion chat, and activity trends are **not** diagnostic, therapeutic, or crisis tools. |
| **Sharing & Auth** | A `SAATHI-...` sharing ID grants full edit access to that space; user accounts and token revocation are future work. |
| **Voice TTS in Cloud** | Free `Lekha`/`Rishi` server WAV synthesis runs on local macOS hosts; cloud/Netlify deployments use browser `speechSynthesis` (plus bundled offline Hindi prompts) unless Bhashini TTS credentials are supplied. |
| **Notifications** | Browser reminder notifications fire only while the app is open; background Web Push is future work. |
| **Data hygiene** | `.env`, `saathi.sqlite`, `dist/`, and `node_modules/` are gitignored—never commit API keys or real patient data. *(An early Git commit in repo history included a sample `saathi.sqlite`; rotate any IDs before treating historical clones as private.)* |

For deeper problem mapping, clinical caution notes, and SIH pitch details, see [`SIH26003_PLAN.md`](./SIH26003_PLAN.md).
