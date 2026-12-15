# FactScan AI · Web Verification Platform

A responsive **React + TypeScript + Vite** web application providing full cross-platform feature parity with the **FactScan AI** Android application (`FactScanAI`), connected directly to the shared **PHP + MySQL + Hybrid AI/RAG** backend (`factscanai_backend`).

---

## 1. Project Overview

**FactScan AI** helps journalists, researchers, and everyday users verify suspicious news claims, viral forwarded messages, uploaded documents/screenshots/audio, and web URLs in real time. Both the Kotlin Jetpack Compose Android app and the React web app share the exact same XAMPP PHP REST APIs, MySQL `factscanai` database, user accounts, domain watchlists, radar preferences, verification history, bookmarks, and hybrid AI verification pipeline—introducing zero duplicate backends or divergent business logic.

---

## 2. Technology Stack

| Layer | Technologies Used |
|---|---|
| **Web Frontend** (`web-app`) | React `^19.3.1`, TypeScript `~7.0.2`, Vite `^8.4.0`, Tailwind CSS `^4.3.5` (`@tailwindcss/vite`), React Router DOM `^7.18.7`, Axios `^1.22.0`, Lucide React `^1.88.0`, Oxlint `^1.94.0` |
| **Android App** (`FactScanAI`) | Kotlin, Jetpack Compose, Material 3, Retrofit2, OkHttp3, Gson, Google ML Kit OCR, SharedPreferences (`SessionManager`, `VerificationStorage`) |
| **Backend API** (`factscanai_backend`) | PHP 8+ (XAMPP Apache), PDO with `utf8mb4` (`ATTR_EMULATE_PREPARES = false`), session + `X-User-Id` authentication, JSON & multipart upload handlers |
| **Database** | MySQL / MariaDB (`factscanai`, 14 core relational tables) |
| **AI / SLM / ML / RAG** | Key-pooled Google Gemini REST API (with Search Grounding), Local Ollama SLM (`llama3.2:3b`), Flask Python Ensemble ML Microservice (`LinearSVC` + `LogisticRegression` + `ComplementNB`, joblib + ONNX exports), Multi-Edition Google News RSS, Wikipedia/DuckDuckGo RAG, RDAP Domain Forensics |

---

## 3. System Architecture

```mermaid
flowchart LR
    Web["React + Vite Web App\n(Desktop · Tablet · Mobile)"] -->|Vite Proxy /factscanai_backend\nor Same-Origin HTTPS| PHP
    Android["FactScan AI Android\n(Retrofit2 + OkHttp3)"] -->|HTTP 127.0.0.1 / LAN / ngrok| PHP

    subgraph PHP["Shared PHP Backend (factscanai_backend)"]
        Auth["auth/*.php\n(Login, Signup, Profile, Settings, Password)"]
        Api["api/*.php\n(Analyze, FactCheck, Chat, History, Saved, Radar, Prefs)"]
        AI["AI Orchestrator & Forensics\n(AiAgentOrchestrator, UrlForensicsEngine,\nLiveNewsFetcher, MultiSourceBridge, KnowledgeDatabase)"]
        Auth & Api --> AI
    end

    PHP -->|PDO utf8mb4| MySQL[("MySQL Database\nfactscanai")]
    AI -->|Primary Cloud Reasoning| Gemini["Gemini REST API + Search Grounding"]
    AI -->|Local SLM Fallback| Ollama["Ollama Local LLM\n127.0.0.1:11434 (llama3.2:3b)"]
    AI -->|Fast-Path ML Inference| FlaskML["Python ML Service\n127.0.0.1:5000 (ml/serve.py)"]
    AI -->|Keyless Wire Grounding| Wires["Google News RSS (en-US / en-IN)\n+ Wikipedia + DuckDuckGo + RDAP"]
```

---

## 4. Folder Structure

### Workspace Overview
- `C:\Users\SCAD\StudioProjects\FactScanAI` — Existing Kotlin Jetpack Compose Android application
- `C:\xampp\htdocs\factscanai_backend` — Shared PHP backend, Python ML pipeline, SQL migrations, and file cache
- `C:\Users\SCAD\Desktop\factscan_web\web-app` — React + Vite + TypeScript web application

### React Web Application (`web-app/`)
```text
web-app/
├── .env                          # Local Vite backend proxy URL and API timeout settings
├── .env.example                  # Sample environment variable template
├── .oxlintrc.json                # Oxlint rules for React & TypeScript
├── index.html                    # Entry HTML with Inter / Plus Jakarta Sans / JetBrains Mono fonts
├── package.json                  # Dependencies and scripts (dev, build, lint, preview)
├── public/
│   └── favicon.svg               # Brand favicon
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts                # Vite 8 + Tailwind v4 plugin + /factscanai_backend proxy
└── src/
    ├── App.tsx                   # Provider tree (Theme -> Toast -> Auth -> BrowserRouter -> AppRoutes)
    ├── index.css                 # Light / Dark Navy / OLED Black CSS variables & animations
    ├── main.tsx                  # React 19 root mount
    ├── components/
    │   ├── auth/                 # LoginForm, SignupForm, ChangePasswordCard, LogoutButton
    │   ├── dashboard/            # MemberDashboard, GuestDashboard, ClarityQuickCheckCard, DashboardCharts, LiveRadarSection, SystemTelemetryBar, AnalysisPreviewDialog
    │   ├── navigation/           # Navbar, Sidebar, MobileBottomNav, ThemeCustomizerPanel, navConfig
    │   ├── radar/                # HoaxRadarDrawerContent
    │   ├── ui/                   # Badge, Button, Card, ConfidenceRing, Dialog, Drawer, EmptyState, Input, MarkdownContent, Select, Skeleton, Table, Tabs, Textarea, Toast
    │   └── verification/         # ForensicReportView, LinkCredibilityCard, DebunkCardModal
    ├── hooks/                    # useAuth, useBackendHealth (deduplicated), useCoPilotThreads, useDashboardData, useDebouncedValue, useTheme, useToast
    ├── layouts/                  # PublicLayout, AuthLayout, MainLayout
    ├── pages/                    # Lazy-loaded routes: WelcomePage, AuthPage, AuthRequiredGatePage, DashboardPage, UrlVerifyPage, UploadVerifyPage, CoPilotPage, AnalysisDetailPage, HoaxRadarPage, TrustedSourcesPage, HistoryPage, SavedArticlesPage, InsightsPage, ProfilePage, SettingsPage, DesignSystemPage, NotFoundPage
    ├── routes/                   # AppRoutes (route-based lazy splitting) & RouteGuards
    ├── services/                 # apiClient (Axios + X-User-Id + 401 handler), endpoints, authService, factCheckService, healthService, historyService, insightsService, preferencesService, radarService
    ├── store/                    # AuthContext, ThemeContext (4 modes + 10 accent palettes), ToastContext
    ├── types/                    # Strict TS API/model contracts matching PHP & Android DTOs
    └── utilities/                # analysisReport mappers, cn, env, media validators, storage, url, validation
```

---

## 5. Android and Web Feature Comparison

| Feature / Module | Android Implementation (`FactScanAI`) | React Web Implementation (`web-app`) | Adaptation & Parity Status |
|---|---|---|---|
| **Onboarding & Welcome** | `SplashScreen.kt`, `OnboardingScreen.kt` | [WelcomePage.tsx](src/pages/WelcomePage.tsx) (`/`, `/welcome`) | Adapted into responsive landing hero & 3-pillar summary cards |
| **Authentication (Login / Signup)** | `AuthScreen.kt`, `AuthViewModel.kt`, `SessionManager.kt` | [AuthPage.tsx](src/pages/AuthPage.tsx) (`/auth`, `/login`, `/signup`, `/register`) | Identical email/password rules (`8+ chars`, blocked disposable domains) & shared accounts |
| **User Roles (Guest vs Member)** | `SessionManager.isLoggedIn()` gating | [RouteGuards.tsx](src/routes/RouteGuards.tsx) (`GuestOnlyRoute`, `AccountRequiredRoute`) + [AuthRequiredGatePage.tsx](src/pages/AuthRequiredGatePage.tsx) | Instant guest verification + MySQL-persisted member workspaces |
| **Role-Based Dashboards** | `HomeScreen.kt` tabs & quick actions | [DashboardPage.tsx](src/pages/DashboardPage.tsx) -> `MemberDashboard` / `GuestDashboard` | Real KPI cards, SVG charts, sortable activity tables, quick check toolkit |
| **URL Forensics Scanner** | `CheckUrlScreen.kt`, `UrlFactCheckModalSheet.kt`, `LinkCredibilityCard.kt` | [UrlVerifyPage.tsx](src/pages/UrlVerifyPage.tsx) (`/verify/url`) & [LinkCredibilityCard.tsx](src/components/verification/LinkCredibilityCard.tsx) | Supports `https://`, `www.`, bare domains, clipboard paste, 24h cache bypass, RDAP/TLS/typosquat checks |
| **Upload, OCR & Audio Verification** | `UploadArticleScreen.kt`, CameraX + ML Kit OCR (`OcrHelper.kt`) | [UploadVerifyPage.tsx](src/pages/UploadVerifyPage.tsx) (`/verify/upload`) | Drag-and-drop PDF/DOCX/TXT/CSV/MD, screenshot preview (`JPG/PNG/WEBP`), audio (`MP3/WAV/M4A`), plus pasted text deep verification |
| **Forensic Report & Debunk Sharing** | `DetailedAnalysisScreen.kt`, `DebunkCardGenerator.kt` | [AnalysisDetailPage.tsx](src/pages/AnalysisDetailPage.tsx) (`/analysis/:id`), [ForensicReportView.tsx](src/components/verification/ForensicReportView.tsx), [DebunkCardModal.tsx](src/components/verification/DebunkCardModal.tsx) | Reasoning trace, stylometry bars, cross-source consensus, HTML5 Canvas PNG debunk card download & copy |
| **AI CoPilot & Knowledge Search** | `ContextualAiChatView.kt` + AI tab | [CoPilotPage.tsx](src/pages/CoPilotPage.tsx) (`/copilot`) | Multi-turn context-grounded CoPilot chat, thread history (`localStorage`), Knowledge DB lookup & Multi-Source RAG evidence panel |
| **Live Hoax Radar & Viral Clusters** | `HoaxRadarModalSheet.kt`, `HoaxRadarViewModel.kt`, `NotificationBellButton.kt` | [HoaxRadarPage.tsx](src/pages/HoaxRadarPage.tsx) (`/hoax-radar`) + Navbar [HoaxRadarDrawerContent.tsx](src/components/radar/HoaxRadarDrawerContent.tsx) | Category filtering (`All`, `Health`, `Finance`, `Politics`, `Tech`), debounced search, viral spread spikes, alert acknowledgements |
| **Trusted Sources & Feedback** | `GenuineAppsScreen.kt` | [TrustedSourcesPage.tsx](src/pages/TrustedSourcesPage.tsx) (`/sources`) | Accredited portal cards (`trusted_apps`), favicon with monogram fallback, per-user watchlist trusting, feedback ticket submission |
| **Verification History & Export** | `HistoryViewModel.kt`, `HistoryExportHelper.kt` | [HistoryPage.tsx](src/pages/HistoryPage.tsx) (`/history`) | Verdict filters (`All`, `Real`, `Fake`), pagination, debounced search, bookmark toggle, delete one / clear all, CSV & JSON download |
| **Saved Bookmarks** | `SavedViewModel.kt`, Home Saved Tab | [SavedArticlesPage.tsx](src/pages/SavedArticlesPage.tsx) (`/saved`) | Search, verdict filter, report inspection, bookmark removal |
| **Personal Insights & Rank** | `FactCheckerRankCard.kt`, `PersonalExposureReportCard.kt` | [InsightsPage.tsx](src/pages/InsightsPage.tsx) (`/insights`) | Week/Month analytics, daily scan timeline, verdict donut, narrative patterns, rank & badges |
| **Profile, Password & Watchlist** | `ProfileViewModel.kt`, `ProfileEnhancementsViewModel.kt`, `DomainWatchlistModalSheet.kt` | [ProfilePage.tsx](src/pages/ProfilePage.tsx) (`/profile`) & [SettingsPage.tsx](src/pages/SettingsPage.tsx) (`/settings`) | Edit name/email/language/accent, change password, verification switches, Trusted/Flagged domain CRUD, Radar topic filters, cache clear |
| **Theme Engine** | `Theme.kt`, `AppThemePalettes` (4 modes × 10 accents) | [ThemeContext.tsx](src/store/ThemeContext.tsx) + [ThemeCustomizerPanel.tsx](src/components/navigation/ThemeCustomizerPanel.tsx) | Exact parity across `SYSTEM`, `LIGHT`, `DARK`, `OLED_BLACK` and all 10 FactScan palettes |
| **OS-Specific Boundaries** | `ShareVerifyActivity.kt` overlay, CameraX hardware shutter, `NotificationChannel` / FCM (`save_fcm_token.php`), `OfflineFactCheckEngine.kt` | Replaced by web clipboard paste, file upload/dropzone, toast alerts, and shared online AI APIs | Documented browser-native boundaries (no native Android share overlay or hardware camera trigger) |

---

## 6. API Integration Documentation

All React API calls are centralized in [src/services/apiClient.ts](src/services/apiClient.ts) and [src/services/endpoints.ts](src/services/endpoints.ts). Protected calls attach `X-User-Id` from session state (`sameOriginBackend` also enables `withCredentials: true` for `PHPSESSID` cookies over same-origin Vite proxy/Apache). Endpoints whose CORS headers omit `X-User-Id` (`engine_health.php`, `hoax_radar.php`, `viral_clusters.php`, `knowledge_search.php`, `clear_cache.php`, `check_key_status.php`, `login.php`, `signup.php`) automatically skip injecting `X-User-Id`. HTTP `401` responses outside login/signup trigger clean automatic session expiry handling.

### Endpoint Mapping
- **Auth (`src/services/authService.ts`):**
  - `POST auth/login.php` — Email/password login, returns `user` + `settings`
  - `POST auth/signup.php` — Register account in `users`, `user_profiles`, `user_settings`
  - `POST auth/logout.php` — Close active PHP session
  - `GET | PUT auth/profile.php` — Read/update `fullname`, `email`, `language`, `accent_color` (Android uses `POST`, Web uses `PUT`)
  - `GET | PUT auth/settings.php` — Read/update `strict_verification`, `auto_save_history`, `notifications_enabled` (Web omits custom AI keys)
  - `POST auth/change_password.php` — Update user password (`current_password`, `new_password`)
- **Verification & AI (`src/services/factCheckService.ts`):**
  - `POST api/analyze.php` — 4-layer URL forensics (`url`), text claims (`input`), multipart documents (`file`, `type=DOCUMENT`), with 24h/15m cache & `refresh=1` bypass
  - `POST api/factcheck.php` — Persistent text, URL, document (`DOCUMENT_UPLOAD`), image (`IMAGE`), audio (`AUDIO`) analysis saving to MySQL `verification_history`
  - `POST api/multi_source_check.php` — Live RSS/Wikipedia corroboration consensus (`claim`, `maxSources`)
  - `GET api/knowledge_search.php?q=...` — Sovereign/entity factual registry lookup
  - `POST api/chat.php` — Multi-turn CoPilot assistant (`message`, `history`, `context`)
- **History & Bookmarks (`src/services/historyService.ts`):**
  - `GET | DELETE api/history.php` — Paginated history list (`page`, `limit`, `verdict`, `q`/`search`), single delete (`id` + `user_id`), and `action=clear_all`
  - `GET | POST | DELETE api/saved.php` — List/add/remove user bookmarks (`verification_id` + `user_id`)
  - `GET api/export_history.php?format=csv|json` — Server history export (Web also exports client-filtered CSV/JSON cleanly)
- **Insights, Radar & Sources (`insightsService.ts`, `radarService.ts`, `preferencesService.ts`, `healthService.ts`):**
  - `GET api/personal_analysis.php?period=week|month&refresh=1` — Personal stats, activity chart data, patterns, rank & badges
  - `GET api/stats.php` — Global and optional user verification counts + recent checks
  - `GET api/trending.php`, `GET api/hoax_radar.php`, `GET api/viral_clusters.php` — Trending debunks, categorized radar feed, spread spike clusters
  - `GET | POST api/notifications.php` — Alert logs & mark-alert-read
  - `GET api/trusted_sources.php` — Accredited publisher directory
  - `GET | POST api/domain_watchlist.php` — Per-user `TRUSTED`/`FLAGGED` domain rules (`add`, `remove`, `?check=`, `?batch=`)
  - `GET | POST api/radar_preferences.php` — Sync selected alert categories (`Health`, `Finance`, `Politics`, `Tech`, `General`)
  - `POST api/feedback.php` — Submit source reports or support tickets
  - `GET api/engine_health.php`, `GET api/check_key_status.php`, `POST api/clear_cache.php` — Live telemetry & cache maintenance

---

## 7. Database Integration Overview

The backend connects via PDO (`utf8mb4`, prepared statements with `PDO::ATTR_EMULATE_PREPARES => false`) in `C:\xampp\htdocs\factscanai_backend\config\db.php` to MySQL database **`factscanai`**. Verified active tables:

| Table | Purpose |
|---|---|
| `users` | Core authentication credentials (`id`, `fullname`, `email`, bcrypt `password`, `created_at`) shared seamlessly by Android & Web |
| `user_profiles` | Extended user preferences (`user_id`, `full_name`, `email`, `language`, `accent_color`, `updated_at`) |
| `user_settings` | Verification flags (`strict_verification`, `auto_save_history`, `notifications_enabled`) and optional server-side custom keys |
| `verification_history` | Persistent member analyses (`id`, `user_id`, `input_type` ENUM `['URL','TEXT_CLAIM','DOCUMENT_UPLOAD']`, `claim_input`, `headline`, `publisher`, `is_real`, `confidence`, `summary`, `warning_signals`, `verified_sources`, `raw_gemini_response`, `created_at`) |
| `saved_verifications` | Member bookmarks linking `user_id` ↔ `verification_id` |
| `user_domain_watchlist` | Per-user domain trust/flag rules (`TRUSTED` / `FLAGGED`) |
| `user_radar_preferences` | Per-user alert topic preferences JSON |
| `analysis_feedback` | User feedback & support inquiry tickets (`AGREE`, `DISAGREE`, `INACCURATE_SOURCE`, `OTHER`) |
| `trusted_apps` | Curated directory of accredited news wires & fact-check portals |
| `viral_hoax_clusters` | Tracked claim spread frequencies across checks |
| `global_news_index` / `world_facts` | Local indexed news dispatches & structured entity facts |
| `domain_reputation_cache` | Cached domain age/reputation metadata |
| `password_resets` | Schema table reserved for password resets (no PHP endpoint exposed yet) |

---

## 8. AI, SLM and RAG Integration Details

All AI processing executes server-side inside `factscanai_backend`—no AI API keys or models are bundled or exposed in React:

1. **Unified Verification & Conversational Orchestration (`analyze.php`, `factcheck.php`, `chat.php`, `AiAgentOrchestrator`):**
   - **Primary LLM:** Google Gemini REST API (`AIKeysConfig` server-side key pooling & key rotation on `429`/`403`) with Google Search Grounding.
   - **Local Small Language Model (SLM) Fallback:** Ollama at `http://127.0.0.1:11434` (`llama3.2:3b`, configurable via backend `.env`) invoked cleanly with structured JSON formatting (`api/generate` and `api/chat`) when Gemini keys are unavailable or rate-limited.
   - **Python Ensemble ML Microservice & Embedded PHP Engine:** Flask prediction server (`ml/serve.py` on `http://127.0.0.1:5000/predict`) combining word/char n-gram TF-IDF + linguistic features with calibrated `LinearSVC`, `LogisticRegression`, and `ComplementNB` (`model.joblib`, `factscan_model.onnx`, `trained_classifier.json`; `training_metrics.json` records `770` dataset rows and `97.4%` test accuracy), backed by `FactCheckEngine` rule/ML evaluation in PHP.
2. **Retrieval-Augmented Generation (RAG) & 4-Layer URL Forensics:**
   - **Hybrid Evidence Retrieval (`LiveNewsFetcher`, `MultiSourceBridge`, `KnowledgeDatabase`):** Concurrently fetches multi-edition Google News RSS (`en-US` and `en-IN`), Wikipedia Search summaries, DuckDuckGo Instant Answers, and MySQL `global_news_index` / `world_facts` before injecting grounded context into `analyze.php`, `factcheck.php`, `chat.php`, and `multi_source_check.php`.
   - **URL Forensics (`UrlForensicsEngine`):** Evaluates JSON-LD / OpenGraph extraction, anti-bot slug recovery, RDAP domain registration age, TLS transport security, typosquat risk, and clickbait scoring.

---

## 9. Installation and Execution Instructions

### Prerequisites
- **XAMPP** (Apache + MySQL running, database `factscanai` imported/active) with `factscanai_backend` located in `C:\xampp\htdocs\factscanai_backend`
- **Node.js & npm** installed
- *(Optional for local SLM / ML acceleration)* Ollama running with `llama3.2:3b` on port `11434`, and/or Python virtual environment running `ml/serve.py` on port `5000`

### Steps to Run Locally
1. Ensure XAMPP **Apache** and **MySQL** services are running cleanly (`http://localhost/factscanai_backend/api/engine_health.php` should return `{"success": true, ...}`).
2. Configure environment variables in `web-app`:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Install dependencies and start the Vite development server:
   ```powershell
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser. All `/factscanai_backend/*` requests automatically proxy to `http://localhost/factscanai_backend/*`.

### Quality & Build Scripts
```powershell
npm run lint      # Runs oxlint across TypeScript & React sources
npm run build     # Runs strict tsc -b typecheck + Vite production build into dist/
npm run preview   # Serves the compiled dist/ build locally for verification
```

---

## 10. Environment Variable Configuration

### Web Frontend (`web-app/.env`)
| Variable | Default (`web-app/.env.example`) | Description |
|---|---|---|
| `VITE_APP_NAME` | `FactScan AI` | Display application title prefix |
| `VITE_PHP_BACKEND_URL` | `http://localhost/factscanai_backend` | Target origin used by Vite dev proxy (`vite.config.ts`) |
| `VITE_API_BASE_URL` | `/factscanai_backend` | Axios base URL prefix (keep `/factscanai_backend` for same-origin proxy & Apache hosting) |
| `VITE_API_TIMEOUT_MS` | `60000` | HTTP request timeout in milliseconds (15s minimum enforced, 60s+ for uploads/AI) |

### PHP Backend (`C:\xampp\htdocs\factscanai_backend\.env`, server-side only)
- `GEMINI_API_KEY` / `OPENAI_API_KEY`: Optional cloud AI keys read exclusively on the PHP server
- `OLLAMA_URL` / `OLLAMA_MODEL`: Optional local SLM endpoint (`http://127.0.0.1:11434/api/generate`, `llama3.2:3b`)

---

## 11. Production Deployment Instructions

1. Build the optimized production bundle from `web-app`:
   ```powershell
   npm run build
   ```
2. Deploy `dist/` in one of two supported topologies:
   - **Option A — Same-Origin Apache Hosting (Recommended):** Place `dist/` contents under Apache web root (e.g. `https://your-domain/`), keeping `/factscanai_backend` on the same origin (`https://your-domain/factscanai_backend`). Add an Apache SPA fallback `RewriteRule` (`FallbackResource /index.html` or rewrite non-file requests to `/index.html` while excluding `/factscanai_backend/`).
   - **Option B — Reverse Proxy / Separate Static Host:** Serve `dist/` over HTTPS and proxy `/factscanai_backend/*` to the PHP server over TLS so `withCredentials` same-origin session cookies remain active cleanly.
3. Verify `factscanai_backend/.htaccess` remains active on Apache so `.env`, `config/`, `storage/`, `ml/`, `sql/`, logs, and `.py`/`.joblib`/`.onnx` files are denied direct HTTP access (`Require all denied`).
4. Ensure MySQL credentials in `config/db.php` and HTTPS (`https://`) are configured for production rather than local `http://localhost`.

---

## 12. Testing and Verification Report

The checks below were directly executed against the final codebase (`web-app` + live XAMPP `factscanai_backend` + MySQL `factscanai`) using clean isolated synthetic test records that were removed immediately after testing:

- **Static Lint & TypeScript Compilation:**
  - `npm run lint` (`oxlint`): **0 warnings, 0 errors**.
  - `npm run build` (`tsc -b && vite build`): **Passed** with zero TypeScript errors, route-based code splitting across layouts and pages, lazy drawers (`ThemeCustomizerPanel`, `HoaxRadarDrawerContent`), deduplicated `engine_health.php` polling, debounced search inputs (`useDebouncedValue`), lazy/async image loading (`loading="lazy" decoding="async"`), and zero chunks exceeding Vite's 500 kB threshold.
- **Routing & Live Production Preview Verification:**
  - Verified all workspace routes (`/`, `/welcome`, `/auth`, `/login`, `/signup`, `/register`, `/dashboard`, `/verify/url`, `/verify/upload`, `/copilot`, `/hoax-radar`, `/sources`, `/history`, `/saved`, `/insights`, `/profile`, `/settings`, `/design-system`, `/analysis/1`) serve HTTP `200 OK`.
- **End-to-End Integration Verification (Over Vite Proxy `/factscanai_backend` & Direct PHP):**
  - Role gating (`Guest` 401 enforcement on protected routes vs `Member` 200 access).
  - Account signup, login, profile update (`PUT auth/profile.php`), settings update (`PUT auth/settings.php`), password change (`POST auth/change_password.php`), and logout.
  - Persistent claim verification (`factcheck.php`), multipart document/screenshot upload (`TXT` & `PNG`), history listing, bookmark creation/listing/removal (`saved.php`), history deletion (`DELETE api/history.php?id=...&user_id=...`), domain watchlist batch/CRUD (`domain_watchlist.php`), radar topic sync (`radar_preferences.php`), personal insights refresh (`personal_analysis.php?refresh=1`), CoPilot chat (`chat.php`), URL forensics (`analyze.php`), and knowledge search (`knowledge_search.php`).
  - Baseline DB integrity verified before and after cleanup (`users = 19`, `verification_history = 23` unchanged).

---

## 13. Known Limitations

1. **Automated Interactive Browser & Device UI Runs:** Chrome remote debugging (`DevToolsActivePort`) and Android ADB devices/emulators were unavailable on the verification host, so live automated browser DOM clicking (desktop/tablet/mobile) and on-device Jetpack Compose touch interactions could not be automated and should be spot-checked interactively in a live browser/device session.
2. **Password Recovery Backend Gap:** Although MySQL contains a `password_resets` table, `factscanai_backend/auth/` has no forgot-password or OTP verification PHP endpoints; authenticated password updates are supported via `auth/change_password.php`, and the login UI displays inline guidance rather than simulating unbacked reset emails.
3. **Upstream PHP Query Precedence on `DELETE`:** Unmodified `api/history.php` and `api/saved.php` inspect `$_GET["id"]` ahead of `HTTP_X_USER_ID` when no PHP session cookie is active; Web works around this safely in [historyService.ts](src/services/historyService.ts) by supplying `user_id` explicitly alongside `id`/`verification_id`, without altering PHP contracts.
4. **Native Android Capabilities:** System-wide `ACTION_SEND` Share Overlay (`ShareVerifyActivity`), live camera hardware preview (`CameraX` + on-device ML Kit OCR), native `NotificationChannel` push receivers (`save_fcm_token.php`), and Android's offline SQL/fallback model (`OfflineFactCheckEngine.kt`) are device-specific capabilities adapted into standard web workflows (clipboard paste, multipart file/screenshot/audio uploads, toast notifications, and live backend AI).
