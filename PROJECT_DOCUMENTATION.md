# DocuFlow AI — Development Timeline & Detailed Project Report

> **AI-Powered Document Intelligence & Business Automation Platform**
> Developer: Patel Aryan | Duration: 16–20 February 2026 (5 Days)

---

## 📅 Development Timeline Overview

```
Week: 16 Feb – 20 Feb 2026
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Day 1 │ Mon 16-02-2026 │ 📐 Planning (Architecture)
Day 2 │ Tue 17-02-2026 │ 🔍 Research (APIs)
Day 3 │ Wed 18-02-2026 │ 🏗️ Design (Backend)
Day 4 │ Thu 19-02-2026 │ ⚙️  Setup (Environment)
Day 5 │ Fri 20-02-2026 │ 🚀 Prototype (Backend)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

---

## 📅 Day 1 — 16-02-2026 (Monday) — Planning (Architecture)

### 🎯 Objective
Define the full system architecture, identify technology stack, plan database schema, map out all features, and establish the project structure.

---

### 1.1 System Architecture Design

Designed a **full-stack SPA architecture** with clear separation of concerns:

```
┌──────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React SPA)                          │
│          Vite + React 18 + TypeScript + Tailwind CSS             │
│                  ▼ HTTP REST (JSON) ▼                            │
├──────────────────────────────────────────────────────────────────┤
│                 BACKEND (Python FastAPI)                          │
│        Authentication │ CRUD Routers │ AI Extraction             │
│                  ▼ Supabase SDK ▼                                │
├──────────────────────────────────────────────────────────────────┤
│              EXTERNAL SERVICES                                   │
│   Supabase (DB + Auth + Storage)  │  Google Gemini AI            │
└──────────────────────────────────────────────────────────────────┘
```

**Key decisions made:**
- **Frontend**: React + TypeScript + Vite (fast builds, HMR, SWC compiler)
- **UI Library**: shadcn/ui (Radix UI primitives) — accessible, customizable, 49 components
- **Backend**: Python FastAPI — async support, automatic OpenAPI docs, Pydantic validation
- **Database**: Supabase (hosted PostgreSQL) — built-in auth, storage, Row Level Security
- **AI**: Google Gemini 2.5 Flash — vision model for document understanding
- **Default Currency**: INR (₹) — all amounts auto-converted

---

### 1.2 Feature Planning

Planned the complete feature set for the platform:

| # | Feature | Priority | Page/Component |
|---|---------|----------|----------------|
| 1 | User Authentication (email/password) | P0 | `Login.tsx`, `Signup.tsx` |
| 2 | Protected Route Guards | P0 | `ProtectedRoute.tsx` |
| 3 | Sidebar Navigation (collapsible) | P0 | `AppSidebar.tsx`, `DashboardLayout.tsx` |
| 4 | Document Upload (PDF, images) | P0 | `UploadDocument.tsx` |
| 5 | AI Document Extraction | P0 | `extraction.py`, `ai.ts` |
| 6 | Currency Detection & INR Conversion | P1 | `currency.py` |
| 7 | Invoice CRUD + Status Management | P0 | `Invoices.tsx`, `invoices.py` |
| 8 | Contract CRUD + Status Tracking | P1 | `Contracts.tsx`, `contracts.py` |
| 9 | Vendor Directory | P1 | `Vendors.tsx`, `vendors.py` |
| 10 | Dashboard with KPI Cards | P0 | `Dashboard.tsx`, `dashboard.py` |
| 11 | Analytics Charts (bar, area, pie) | P1 | `Analytics.tsx` |
| 12 | Search & Filter on Lists | P2 | All list pages |
| 13 | Signed URL Document Download | P1 | `documents.py` |
| 14 | Delete with Confirmation | P2 | `Invoices.tsx` |
| 15 | Light/Dark Mode | P2 | `index.css` |

---

### 1.3 Database Schema Planning

Planned 4 core tables with relationships:

```
┌──────────────┐       ┌──────────────┐
│   vendors    │       │  documents   │
│──────────────│       │──────────────│
│ id (PK)      │       │ id (PK)      │
│ user_id (FK) │       │ user_id (FK) │
│ vendor_name  │       │ file_url     │
│ created_at   │       │ file_name    │
└──────┬───────┘       │ type         │
       │               │ status       │
       │               │ upload_date  │
       │               └──────┬───────┘
       │                      │
       ▼                      ▼
┌──────────────────────────────────────┐
│           invoice_data               │
│──────────────────────────────────────│
│ id (PK)                              │
│ document_id (FK → documents)         │
│ vendor_id (FK → vendors)             │
│ invoice_number, invoice_date         │
│ due_date, total_amount, tax_amount   │
│ payment_status, summary_text         │
│ confidence_score, created_at         │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│           contract_data              │
│──────────────────────────────────────│
│ id (PK)                              │
│ document_id (FK → documents)         │
│ parties, start_date, end_date        │
│ payment_terms, summary_text          │
│ status, created_at                   │
└──────────────────────────────────────┘
```

**RLS Policies planned**: All tables filtered by `user_id = auth.uid()` so users can only see their own data.

---

### 1.4 Project Directory Structure Planned

```
docuflow-ai-main/
├── src/                    # React frontend
│   ├── pages/              # 10 page components
│   ├── components/         # Reusable components (4 custom + 49 shadcn/ui)
│   ├── contexts/           # Auth context provider
│   ├── hooks/              # Custom hooks (mobile detection, toast)
│   ├── lib/                # API layer, Supabase client, AI calls, utilities
│   ├── App.tsx             # Root routing
│   ├── main.tsx            # Entry point
│   └── index.css           # Design system tokens
├── backend/                # Python FastAPI
│   ├── main.py             # App entry point
│   ├── config.py           # Supabase configuration
│   ├── currency.py         # Currency conversion module
│   └── routers/            # 7 API route modules
└── Configuration files     # Vite, Tailwind, TypeScript, ESLint
```

---

### 1.5 Related Files Created/Planned on Day 1

| File | Purpose | Details |
|------|---------|---------|
| `package.json` | Frontend dependencies | React 18, TypeScript, Vite, shadcn/ui, Recharts, Supabase JS, Zod, React Hook Form, date-fns |
| `vite.config.ts` | Build tool config | Port 8080, SWC plugin, `@` path alias to `./src`, HMR overlay disabled |
| `tailwind.config.ts` | CSS framework config | Custom colors (success, warning, info), Inter/JetBrains Mono fonts, fade-in/slide-in animations, sidebar colors, chart palette |
| `tsconfig.json` | TypeScript config | Strict mode, path aliases |
| `index.html` | HTML shell | Root div, meta tags, viewport setup |
| `components.json` | shadcn/ui config | Style: "new-york", Tailwind CSS, Radix UI aliases |
| `.gitignore` | Git ignore rules | node_modules, dist, .env |

---

---

## 📅 Day 2 — 17-02-2026 (Tuesday) — Research (APIs)

### 🎯 Objective
Research and evaluate all external APIs and services needed: Supabase (database, auth, storage), Google Gemini AI (document extraction), and currency conversion approaches.

---

### 2.1 Supabase Research

**Supabase** selected as the Backend-as-a-Service platform:

| Feature | Research Finding | How We Use It |
|---------|-----------------|---------------|
| **PostgreSQL Database** | Managed PostgreSQL with real-time subscriptions | 4 tables: `documents`, `vendors`, `invoice_data`, `contract_data` |
| **Authentication** | Built-in email/password auth with JWT tokens | `supabase.auth.signUp()`, `signInWithPassword()`, `getSession()` |
| **Row Level Security** | SQL policies that restrict data per user | All tables have `user_id = auth.uid()` policies |
| **Storage** | S3-compatible file storage with signed URLs | `documents` bucket for PDF/image uploads |
| **Client Libraries** | Python SDK (`supabase==2.10.0`) + JS SDK (`@supabase/supabase-js`) | Both used in backend and frontend respectively |

**Related files that implement Supabase:**

| File | Role | Key Supabase Calls |
|------|------|---------------------|
| `src/lib/supabase.ts` | Frontend client setup | `createClient()`, `auth.getSession()`, `auth.onAuthStateChange()` |
| `src/contexts/AuthContext.tsx` | Auth state management | `auth.signUp()`, `auth.signInWithPassword()`, `auth.signOut()` |
| `backend/config.py` | Backend client setup | `create_client()`, `ClientOptions` with JWT headers |
| `backend/routers/auth.py` | JWT verification | `supabase.auth.get_user(token)` |
| `backend/routers/documents.py` | File storage operations | `storage.from_("documents").upload()`, `.download()`, `.remove()`, `.create_signed_url()` |

---

### 2.2 Google Gemini AI Research

**Gemini 2.5 Flash** selected for document data extraction via vision API:

| Aspect | Detail |
|--------|--------|
| **Model** | `gemini-2.5-flash` |
| **API Endpoint** | `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent` |
| **Input** | Multimodal: text prompt + base64-encoded document (PDF/image) |
| **Output** | Structured JSON with extracted fields |
| **Auth** | API key appended as query parameter (`?key=`) |
| **Parameters** | Temperature: 0.1, maxOutputTokens: 4096, responseMimeType: "application/json" |

**Supported document types researched:**

| Format | MIME Type | Use Case |
|--------|-----------|----------|
| PDF | `application/pdf` | Invoices, contracts, receipts |
| PNG | `image/png` | Scanned documents |
| JPEG | `image/jpeg` | Camera captures |
| WebP | `image/webp` | Modern image format |

**AI prompt design** — Two specialized prompts were designed:

**Invoice Prompt** — Extracts:
```json
{
  "invoice_number": "string",
  "invoice_date": "YYYY-MM-DD",
  "due_date": "YYYY-MM-DD",
  "total_amount": "number (original currency)",
  "tax_amount": "number (original currency)",
  "detected_currency": "ISO code (USD, EUR, etc.)",
  "summary_text": "brief AI summary"
}
```

**Contract Prompt** — Extracts:
```json
{
  "parties": "all parties listed",
  "start_date": "YYYY-MM-DD",
  "end_date": "YYYY-MM-DD",
  "payment_terms": "description",
  "detected_currency": "ISO code",
  "summary_text": "brief AI summary"
}
```

**Related files:**

| File | Role |
|------|------|
| `backend/routers/extraction.py` | Full Gemini API integration, prompts, JSON parsing, error handling |
| `src/lib/ai.ts` | Frontend function to call the extraction endpoint |

---

### 2.3 Currency Conversion Research

**Decision**: Use hardcoded exchange rates (not live API) for simplicity and offline support.

**Researched currencies** and approximate INR rates:

| Currency | Code | Symbol | Rate to INR |
|----------|------|--------|-------------|
| US Dollar | USD | $ | 83 |
| Euro | EUR | € | 90 |
| British Pound | GBP | £ | 105 |
| UAE Dirham | AED | — | 23 |
| Japanese Yen | JPY | ¥ | 0.56 |
| Canadian Dollar | CAD | — | 61 |
| Australian Dollar | AUD | — | 54 |
| Singapore Dollar | SGD | — | 62 |
| Swiss Franc | CHF | — | 94 |
| Indian Rupee | INR | ₹ | 1 (base) |

**Number format handling researched:**
- **Indian format**: 1,23,456.78 (commas used as thousands separators)
- **European format**: 1.234,56 (dot = thousands, comma = decimal)
- **Solution**: `parse_localized_number()` — checks position of last comma vs last dot to determine format

**Related file:** `backend/currency.py` — Contains `convert_to_inr()`, `parse_localized_number()`, `parse_and_convert_to_inr()`

---

### 2.4 Frontend Library Research

| Library | Version | Why Selected |
|---------|---------|-------------|
| **React 18** | ^18.3.1 | Concurrent rendering, hooks, ecosystem |
| **shadcn/ui** | Latest | Not a dependency — copies component source code into project. Full control, accessible (Radix primitives), beautiful defaults |
| **Recharts** | ^2.15.4 | React-native charting, responsive containers, composable API |
| **TanStack React Query** | ^5.83.0 | Server state caching, auto-refetch, devtools |
| **React Router DOM** | ^6.30.1 | Client-side routing, nested layouts, protected routes |
| **Lucide React** | ^0.462.0 | 1000+ consistent SVG icons, tree-shakeable |
| **Sonner** | ^1.7.4 | Beautiful toast notifications with stacking |
| **Zod** | ^3.25.76 | Runtime schema validation |

---

---

## 📅 Day 3 — 18-02-2026 (Wednesday) — Design (Backend)

### 🎯 Objective
Design the complete Python FastAPI backend architecture: routers, authentication middleware, Pydantic models, API contracts, and the AI extraction pipeline.

---

### 3.1 Backend Architecture Design

```
backend/
├── main.py                 # FastAPI app + CORS + router registration
├── config.py               # Supabase client factory + env vars
├── currency.py             # Currency detection & conversion
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables
└── routers/
    ├── __init__.py          # Package init
    ├── auth.py              # JWT authentication dependency
    ├── vendors.py           # GET/POST/DELETE /api/vendors
    ├── documents.py         # Upload/Delete/Status/SignedURL
    ├── invoices.py          # CRUD + status updates
    ├── contracts.py         # CRUD
    ├── dashboard.py         # Stats + analytics endpoints
    └── extraction.py        # Gemini AI extraction pipeline
```

---

### 3.2 API Endpoint Design

Designed **17 REST API endpoints** across 6 routers:

#### Vendors Router (`routers/vendors.py`) — Prefix: `/api/vendors`
| Method | Path | Body/Params | Response | Purpose |
|--------|------|-------------|----------|---------|
| GET | `/api/vendors` | — | `Vendor[]` | List all user's vendors |
| POST | `/api/vendors` | `{ vendor_name }` | `Vendor` | Create new vendor |
| DELETE | `/api/vendors/:id` | — | `{ success }` | Delete vendor |

#### Documents Router (`routers/documents.py`) — Prefix: `/api/documents`
| Method | Path | Body/Params | Response | Purpose |
|--------|------|-------------|----------|---------|
| POST | `/api/documents/upload` | `FormData(file, type)` | `Document` | Upload to Supabase Storage + create DB record |
| DELETE | `/api/documents/:id` | `?file_url=` | `{ success }` | Remove from storage + delete record |
| PATCH | `/api/documents/:id/status` | `{ status }` | `{ success }` | Update processing status |
| GET | `/api/documents/:id/signed-url` | `?file_path=` | `{ signedUrl }` | Generate 1-hour download link |

#### Invoices Router (`routers/invoices.py`) — Prefix: `/api/invoices`
| Method | Path | Body/Params | Response | Purpose |
|--------|------|-------------|----------|---------|
| GET | `/api/invoices` | — | `InvoiceData[]` | List with vendor + document joins |
| POST | `/api/invoices` | `InvoiceCreate` | `InvoiceData` | Create invoice |
| DELETE | `/api/invoices/:id` | `?document_id=&file_url=` | `{ success }` | Cascade delete: invoice → storage → document |
| PATCH | `/api/invoices/:id/status` | `{ payment_status }` | `{ success }` | Update paid/pending/overdue |

#### Contracts Router (`routers/contracts.py`) — Prefix: `/api/contracts`
| Method | Path | Body/Params | Response | Purpose |
|--------|------|-------------|----------|---------|
| GET | `/api/contracts` | — | `ContractData[]` | List with document joins |
| POST | `/api/contracts` | `ContractCreate` | `ContractData` | Create contract |

#### Dashboard Router (`routers/dashboard.py`) — Prefix: `/api`
| Method | Path | Response | Purpose |
|--------|------|----------|---------|
| GET | `/api/dashboard/stats` | `{ totalInvoices, pendingAmount, activeContracts, dueThisWeek, recentDocs }` | Dashboard KPIs |
| GET | `/api/analytics` | `{ invoices, contractCount, documents }` | Raw data for charts |

#### Extraction Router (`routers/extraction.py`) — Prefix: `/api`
| Method | Path | Body | Response | Purpose |
|--------|------|------|----------|---------|
| POST | `/api/extract-document` | `{ documentId, fileUrl, docType }` | `{ success, data }` | AI document extraction |

---

### 3.3 Pydantic Data Models Designed

```python
# Vendors
class VendorCreate(BaseModel):
    vendor_name: str

# Invoices
class InvoiceCreate(BaseModel):
    document_id: str
    vendor_id: str
    invoice_number: str
    invoice_date: str           # YYYY-MM-DD
    due_date: str               # YYYY-MM-DD
    total_amount: float         # Amount in INR (after conversion)
    tax_amount: float           # Tax in INR (after conversion)
    payment_status: str         # "pending" | "paid" | "overdue"
    summary_text: str           # AI-generated summary
    confidence_score: float     # Always 0 (reserved for future use)

class InvoiceStatusUpdate(BaseModel):
    payment_status: str         # "pending" | "paid" | "overdue"

# Contracts
class ContractCreate(BaseModel):
    document_id: str
    parties: str                # All parties listed
    start_date: str             # YYYY-MM-DD
    end_date: str               # YYYY-MM-DD
    payment_terms: str
    summary_text: str
    status: str                 # "active" | "expired" | "pending"

# Extraction
class ExtractionRequest(BaseModel):
    documentId: str
    fileUrl: str                # Supabase storage path
    docType: str                # "invoice" | "contract"
```

---

### 3.4 Authentication Middleware Design

Designed a **dependency-injection based auth system** using FastAPI's `Depends()`:

```
Every Protected Request
        │
        ▼
 Authorization: Bearer <JWT>
        │
        ▼
 auth.py: get_current_user()
        │
        ├─ Extract token from header
        ├─ Validate via supabase.auth.get_user(token)
        ├─ Create RLS-enabled Supabase client
        │
        ▼
 Returns: { id, email, access_token, client }
        │
        ▼
 Router handler uses client for ALL database operations
 (RLS ensures user can only see their own data)
```

**Related file:** `backend/routers/auth.py`

---

### 3.5 AI Extraction Pipeline Design

Designed the full **document → AI → structured data** pipeline:

```
Step 1: Download file from Supabase Storage
          ▼
Step 2: Base64 encode the file bytes
          ▼
Step 3: Detect MIME type from file extension
          ▼
Step 4: Select prompt (Invoice vs Contract)
          ▼
Step 5: Call Gemini API (multimodal: text + image/pdf)
          ▼
Step 6: Parse JSON from AI response
        ├─ Strip markdown code fences
        ├─ Find outermost { } or [ ]
        ├─ Fix trailing commas
        ├─ Remove control characters
          ▼
Step 7: Currency conversion (invoices only)
        ├─ Read detected_currency field
        ├─ Convert total_amount to INR
        ├─ Convert tax_amount to INR
        ├─ Store originals as *_original fields
        ├─ Add conversion note to summary
          ▼
Step 8: Return { success: true, data: {...} }
```

**Related files:**

| File | What It Does |
|------|-------------|
| `backend/routers/extraction.py` | Complete pipeline implementation (185 lines) |
| `backend/currency.py` | `convert_to_inr()`, `parse_localized_number()`, `parse_and_convert_to_inr()` |
| `src/lib/ai.ts` | Frontend `extractDocument()` function |
| `src/pages/UploadDocument.tsx` | Calls extraction and displays results in review popup |

---

### 3.6 CORS Configuration Design

```python
# Allowed origins for cross-origin requests
allow_origins = [
    "http://localhost:5173",    # Vite default port
    "http://localhost:8080",    # Our configured Vite port
    "http://127.0.0.1:5173",   # Alternative localhost
]
```

**Related file:** `backend/main.py`

---

---

## 📅 Day 4 — 19-02-2026 (Thursday) — Setup (Environment)

### 🎯 Objective
Set up the complete development environment: initialize the React frontend project, configure all build tools, set up Supabase project, install all dependencies, and configure the design system.

---

### 4.1 Frontend Project Setup

#### Vite + React + TypeScript Initialization

**File: `vite.config.ts`**
```typescript
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",        // Listen on all interfaces
    port: 8080,        // Dev server port
    hmr: { overlay: false },  // Disable error overlay
  },
  plugins: [
    react(),           // @vitejs/plugin-react-swc (SWC compiler)
    mode === "development" && componentTagger(),  // lovable-tagger (dev only)
  ],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },  // @ → ./src
  },
}));
```

#### TypeScript Configuration

**File: `tsconfig.json`** — Root config with project references
**File: `tsconfig.app.json`** — App source compilation (strict mode, JSX, path aliases)
**File: `tsconfig.node.json`** — Node/tooling config (Vite, ESLint configs)

---

### 4.2 shadcn/ui Component Library Setup

Installed and configured **49 UI components** from shadcn/ui into `src/components/ui/`:

**File: `components.json`** — shadcn/ui configuration:
```json
{
  "style": "new-york",
  "tailwind": { "config": "tailwind.config.ts", "css": "src/index.css" },
  "aliases": { "components": "@/components", "utils": "@/lib/utils" }
}
```

**Components installed** (all in `src/components/ui/`):

| Category | Components |
|----------|------------|
| **Layout** | `accordion`, `card`, `collapsible`, `resizable`, `scroll-area`, `separator`, `tabs` |
| **Navigation** | `breadcrumb`, `menubar`, `navigation-menu`, `pagination`, `sidebar` |
| **Forms** | `button`, `checkbox`, `input`, `input-otp`, `label`, `radio-group`, `select`, `slider`, `switch`, `textarea`, `toggle`, `toggle-group` |
| **Data Display** | `avatar`, `badge`, `calendar`, `carousel`, `chart`, `progress`, `skeleton`, `table` |
| **Feedback** | `alert`, `alert-dialog`, `dialog`, `drawer`, `hover-card`, `popover`, `sheet`, `sonner`, `toast`, `toaster`, `tooltip` |
| **Overlay** | `command`, `context-menu`, `dropdown-menu`, `aspect-ratio` |

---

### 4.3 Design System Setup

#### Global CSS Tokens (`src/index.css`)

Configured complete **light mode** and **dark mode** color system using HSL CSS variables:

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--primary` | `230 80% 56%` (vibrant blue) | `230 80% 60%` | Buttons, links, active states |
| `--accent` | `262 70% 58%` (purple) | `262 70% 60%` | Gradient partner, highlights |
| `--success` | `152 60% 40%` (green) | `152 60% 45%` | Paid status, success messages |
| `--warning` | `38 92% 50%` (amber) | `38 92% 55%` | Pending status, warnings |
| `--destructive` | `0 72% 51%` (red) | `0 72% 51%` | Delete, overdue, errors |
| `--background` | `220 20% 97%` (light gray) | `224 30% 6%` (near black) | Page background |
| `--card` | `0 0% 100%` (white) | `224 25% 10%` (dark gray) | Card surfaces |
| `--sidebar-background` | `224 30% 8%` (dark) | `224 30% 5%` (darker) | Always-dark sidebar |

**Custom utility classes created:**
```css
.glass        → bg-card/80 backdrop-blur-xl border-border/50    /* Glassmorphism effect */
.gradient-primary → linear-gradient(135deg, primary, accent)     /* Brand gradient */
.shadow-glow  → box-shadow: 0 0 20px -5px primary/30            /* Glow effect */
```

**Fonts loaded from Google Fonts:**
- **Inter** (400, 500, 600, 700, 800, 900) — Body text
- **JetBrains Mono** (400, 500, 600) — Code/monospace text

#### Tailwind Configuration (`tailwind.config.ts`)

**Custom animations added:**
```
fade-in  → opacity 0→1 + translateY(8px→0) in 0.3s
slide-in → opacity 0→1 + translateX(-12px→0) in 0.3s
accordion-down/up → Standard Radix accordion height animation
```

**Chart color palette:**
```
chart-1: blue (primary)
chart-2: purple (accent)
chart-3: green (success)
chart-4: amber (warning)
chart-5: red (destructive)
```

---

### 4.4 Supabase Project Setup

**Project URL:** `https://lzcqbkwdurxgehshloqb.supabase.co`

**Tables created in Supabase:**

| Table | Columns | RLS |
|-------|---------|-----|
| `documents` | `id`, `user_id`, `file_url`, `file_name`, `type`, `status`, `upload_date` | ✅ User-scoped |
| `vendors` | `id`, `user_id`, `vendor_name`, `created_at` | ✅ User-scoped |
| `invoice_data` | `id`, `document_id`, `vendor_id`, `invoice_number`, `invoice_date`, `due_date`, `total_amount`, `tax_amount`, `payment_status`, `summary_text`, `confidence_score`, `created_at` | ✅ User-scoped |
| `contract_data` | `id`, `document_id`, `parties`, `start_date`, `end_date`, `payment_terms`, `summary_text`, `status`, `created_at` | ✅ User-scoped |

**Storage bucket created:** `documents` — for file uploads

**Foreign key relationships:**
- `invoice_data.document_id` → `documents.id`
- `invoice_data.vendor_id` → `vendors.id`
- `contract_data.document_id` → `documents.id`

---

### 4.5 Backend Environment Setup

**File: `backend/requirements.txt`**
```
fastapi==0.115.0          # Web framework
uvicorn==0.30.6           # ASGI server
supabase==2.10.0          # Database SDK
python-dotenv==1.0.1      # .env loading
httpx==0.27.2             # Async HTTP (Gemini API)
python-multipart==0.0.12  # File upload support
PyJWT==2.9.0              # JWT handling
```

**File: `backend/.env`**
```
SUPABASE_URL=https://lzcqbkwdurxgehshloqb.supabase.co
SUPABASE_ANON_KEY=eyJ...
GEMINI_API_KEY=AIza...
```

---

### 4.6 Frontend Dependency Installation

**File: `package.json`** — 30 production dependencies + 17 dev dependencies:

| Category | Packages |
|----------|----------|
| **Core** | `react`, `react-dom`, `react-router-dom` |
| **State** | `@tanstack/react-query` |
| **UI** | 23 `@radix-ui/*` packages, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react` |
| **Forms** | `react-hook-form`, `@hookform/resolvers`, `zod` |
| **Data** | `recharts`, `date-fns` |
| **Backend** | `@supabase/supabase-js` |
| **Feedback** | `sonner`, `vaul` (drawer) |
| **Theming** | `next-themes` |
| **Build** | `vite`, `@vitejs/plugin-react-swc`, `typescript`, `tailwindcss`, `postcss`, `autoprefixer` |
| **Testing** | `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` |
| **Lint** | `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` |

---

---

## 📅 Day 5 — 20-02-2026 (Friday) — Prototype (Backend)

### 🎯 Objective
Build and wire up the complete working prototype: implement all backend routers, connect the frontend to the Python API, implement the AI extraction flow, and verify the full upload-to-save pipeline.

---

### 5.1 Backend Implementation

#### `backend/main.py` — FastAPI Application Entry Point

```python
app = FastAPI(title="DocuFlow AI Backend", version="1.0.0")

# CORS middleware for frontend access
app.add_middleware(CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8080", "http://127.0.0.1:5173"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

# Register all 6 routers
app.include_router(vendors.router)
app.include_router(documents.router)
app.include_router(invoices.router)
app.include_router(contracts.router)
app.include_router(dashboard.router)
app.include_router(extraction.router)

# Health check
@app.get("/health")
async def health_check():
    return {"status": "ok"}
```

**Run command:** `uvicorn main:app --reload --port 8000`

---

#### `backend/config.py` — Supabase Client Configuration

Two client types implemented:
1. **Global anon client** — For `auth.get_user()` token verification only
2. **`get_authenticated_client(token)`** — Per-request client with user's JWT injected into headers, enabling Supabase RLS

```python
def get_authenticated_client(access_token: str) -> Client:
    options = ClientOptions(
        headers={"Authorization": f"Bearer {access_token}"}
    )
    return create_client(SUPABASE_URL, SUPABASE_ANON_KEY, options)
```

---

#### `backend/routers/auth.py` — Authentication Dependency

```python
async def get_current_user(request: Request) -> dict:
    # 1. Extract Bearer token from Authorization header
    # 2. Validate via supabase.auth.get_user(token)
    # 3. Return { id, email, access_token, client }
```

Every router uses `user: dict = Depends(get_current_user)` to protect endpoints.

---

#### `backend/routers/extraction.py` — AI Extraction (185 lines)

The **most complex backend module** — complete implementation:

1. **`ExtractionRequest`** Pydantic model validates input
2. **Downloads file** from Supabase Storage using authenticated client
3. **Base64 encodes** file bytes
4. **Detects MIME type**: PDF → `application/pdf`, PNG → `image/png`, JPG → `image/jpeg`, WebP → `image/webp`
5. **Selects prompt** based on `docType` (invoice vs contract)
6. **Calls Gemini API** via `httpx.AsyncClient` with 60-second timeout
7. **`extract_json_from_response()`** — Robust JSON parser:
   - Strips markdown fences (` ```json `)
   - Finds first `{` or `[` character
   - Finds matching closing bracket
   - Fixes trailing commas before `}` or `]`
   - Removes control characters
8. **Currency conversion** for invoices:
   - Stores `total_amount_original` and `tax_amount_original`
   - Converts amounts using `convert_to_inr()`
   - Prepends `[Converted from USD to INR @ 1 USD = ₹83]` to summary

---

#### `backend/currency.py` — Currency Conversion (76 lines)

Three utility functions:

| Function | Input | Output | Logic |
|----------|-------|--------|-------|
| `convert_to_inr(amount, currency)` | `(100.0, "USD")` | `8300.0` | Lookup rate × amount |
| `parse_localized_number(value)` | `"1,234.56"` or `"1.234,56"` | `1234.56` | Detects comma vs dot as decimal |
| `parse_and_convert_to_inr(value, currency?)` | `"$1,234.56"` | `102468.0` | Auto-detect currency from string → parse → convert |

---

#### `backend/routers/documents.py` — File Operations (82 lines)

| Endpoint | Implementation Detail |
|----------|----------------------|
| **Upload** | Reads file bytes, generates path `{user_id}/{timestamp}.{ext}`, uploads to `documents` bucket, creates DB record with status `"processing"` |
| **Delete** | Removes file from storage, deletes DB record |
| **Status Update** | Sets status to `"saved"`, `"processing"`, or `"cancelled"` |
| **Signed URL** | Generates 1-hour (3600s) pre-signed download URL |

---

#### `backend/routers/invoices.py` — Invoice CRUD (80 lines)

| Endpoint | Implementation Detail |
|----------|----------------------|
| **List** | Joins `vendors(*)` and `documents(*)`, ordered by `created_at` desc |
| **Create** | Inserts using `body.model_dump()` |
| **Delete** | Cascade: delete invoice → remove storage file → delete document |
| **Status** | Updates `payment_status` field |

---

#### `backend/routers/contracts.py` — Contract CRUD (43 lines)

| Endpoint | Implementation Detail |
|----------|----------------------|
| **List** | Joins `documents(*)`, ordered by `created_at` desc |
| **Create** | Inserts using `body.model_dump()` |

---

#### `backend/routers/dashboard.py` — Stats & Analytics (73 lines)

**Dashboard stats calculation:**
- `totalInvoices` — `len(invoices)`
- `pendingAmount` — `sum(total_amount)` where `payment_status == "pending"`
- `activeContracts` — count where `status == "active"`
- `dueThisWeek` — invoices where `due_date` is within 7 days and not paid
- `recentDocs` — last 5 documents ordered by `upload_date`

**Analytics data:**
- Returns raw `invoices` data with `vendor_name` joins for frontend chart processing
- Returns `contractCount` and `documents` with type field for pie charts

---

### 5.2 Frontend Implementation

#### `src/lib/supabase.ts` — API Client Layer

```typescript
export const API_BASE_URL = 'http://localhost:8000';

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
    const token = await getAccessToken();
    const res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',  // unless FormData
        },
    });
    if (!res.ok) throw new Error(err.detail || 'API request failed');
    return res;
}
```

---

#### `src/lib/api.ts` — 15 Typed API Functions (184 lines)

All functions use `apiFetch()` and return typed responses:

| Function | Calls | Returns |
|----------|-------|---------|
| `fetchVendors()` | `GET /api/vendors` | `Vendor[]` |
| `createVendor(name)` | `POST /api/vendors` | `Vendor` |
| `deleteVendor(id)` | `DELETE /api/vendors/:id` | `void` |
| `uploadDocument(file, type)` | `POST /api/documents/upload` | `Document` |
| `deleteDocument(id, url)` | `DELETE /api/documents/:id` | `void` |
| `updateDocumentStatus(id, status)` | `PATCH /api/documents/:id/status` | `void` |
| `getDocumentSignedUrl(path)` | `GET /api/documents/_/signed-url` | `string` |
| `fetchInvoices()` | `GET /api/invoices` | `InvoiceData[]` |
| `createInvoice(data)` | `POST /api/invoices` | `InvoiceData` |
| `deleteInvoice(id, docId, url)` | `DELETE /api/invoices/:id` | `void` |
| `updateInvoiceStatus(id, status)` | `PATCH /api/invoices/:id/status` | `void` |
| `fetchContracts()` | `GET /api/contracts` | `ContractData[]` |
| `createContract(data)` | `POST /api/contracts` | `ContractData` |
| `fetchDashboardStats()` | `GET /api/dashboard/stats` | `DashboardStats` |
| `fetchAnalyticsData()` | `GET /api/analytics` | `AnalyticsData` |

---

#### `src/pages/UploadDocument.tsx` — AI Upload Flow (300 lines)

The **core feature page** — end-to-end document processing:

**State management:**
```
file, dragOver, processing, showPopup, docType, vendors, currentDoc, formData
```

**Upload flow:**
1. User selects type (invoice/contract) + drops/selects file
2. `handleUpload()` → `uploadDocument(file, docType)` → receives `Document`
3. `extractDocument(doc.id, doc.file_url, docType)` → Gemini AI extraction
4. Auto-fills form fields from AI response
5. Opens review dialog popup

**Review popup:**
- Vendor selector (dropdown of existing + "Add New Vendor" option)
- Invoice fields: number, dates, amounts (in ₹)
- Contract fields: parties, dates, payment terms
- AI summary textarea (editable)

**Save flow:** `handleSave()` →
1. Resolve vendor (find existing or `createVendor()`)
2. `createInvoice()` or `createContract()` with form data
3. `updateDocumentStatus(doc.id, "saved")`

**Cancel flow:** `handleCancel()` →
1. `deleteDocument(doc.id, doc.file_url)` — cleanup
2. Reset all form state

---

#### `src/pages/Analytics.tsx` — Charts Dashboard (374 lines)

**Custom components built:**
- `StatCard` — KPI card with gradient icon, value, subtitle, optional trend badge
- `CustomTooltip` — Styled chart tooltip with INR formatting
- `PieTooltip` — Tooltip for pie charts with color dot
- `PieLegend` — Custom legend with percentage and count
- `formatINR()` — Formats numbers: ₹1.2L, ₹5.3k, ₹450

**Data transformations (frontend):**
- **Vendor spending**: Group invoices by `vendors.vendor_name`, sum `total_amount`, sort desc, top 6
- **Monthly expenses**: Group by `month year` of `invoice_date`, sum amounts
- **Document breakdown**: Count documents by `type` (invoice vs contract)
- **Payment status**: Count invoices by `payment_status`

**4 Recharts components used:**
1. `BarChart` (horizontal, vertical layout) — Vendor spending
2. `AreaChart` with gradient fill — Monthly trends
3. `PieChart` (donut style, inner radius) — Document types
4. `PieChart` (donut style) — Payment status distribution

---

#### `src/pages/Dashboard.tsx` — Main Dashboard (108 lines)

**4 stat cards:**

| Card | Value Source | Icon | Color |
|------|-------------|------|-------|
| Total Invoices | `stats.totalInvoices` | FileText | Primary blue |
| Pending Payments | `₹stats.pendingAmount` | IndianRupee | Warning amber |
| Active Contracts | `stats.activeContracts` | FileSignature | Success green |
| Due This Week | `stats.dueThisWeek` | AlertTriangle | Destructive red |

**Recent Uploads section:** Last 5 documents with file name, type badge, status badge (saved=green, processing=amber), upload date.

---

#### `src/pages/Invoices.tsx` — Invoice Management (184 lines)

- **Search bar**: Filters by vendor name or invoice number
- **Status filter dropdown**: All / Paid / Pending / Overdue
- **Table columns**: Invoice #, Vendor, Date, Due Date, Amount (₹), Tax (₹), Status (editable dropdown), Actions (download + delete)
- **Inline status edit**: `Select` dropdown → `updateInvoiceStatus()`
- **Delete with confirmation**: `AlertDialog` → `deleteInvoice()` cascade
- **Download**: `getDocumentSignedUrl()` → `window.open()`

---

#### `src/pages/Contracts.tsx` — Contract Tracking (110 lines)

- **Search bar**: Filters by party names
- **Table columns**: Parties, Start, End, Payment Terms, Status (badge), Summary (truncated), Download
- **Status colors**: Active=green, Expired=red, Pending=amber

---

#### `src/pages/Vendors.tsx` — Vendor Directory (136 lines)

- **Search bar**: Filters by vendor name
- **Add Vendor dialog**: Name input with Enter key support
- **Table columns**: Vendor Name, Date Added, Delete button
- Used in UploadDocument page for vendor association

---

#### `src/pages/Login.tsx` — Authentication (79 lines)

- Email + password inputs with show/hide toggle
- `useAuth().signIn()` → navigate to `/dashboard`
- Auto-redirect if already authenticated
- Branded card with gradient Zap icon logo

---

#### `src/pages/Signup.tsx` — Registration (84 lines)

- Full name + email + password form
- `useAuth().signUp()` with `full_name` in user metadata
- Min 6 character password
- Post-signup → redirect to `/login` with "check email" toast

---

#### `src/components/DashboardLayout.tsx` — App Shell (32 lines)

```
SidebarProvider
  └─ flex container (min-h-screen)
      ├─ AppSidebar (left)
      └─ flex-col
           ├─ Header (h-14, sidebar trigger, user avatar)
           └─ Main content (<Outlet />)
```

---

#### `src/components/AppSidebar.tsx` — Navigation (84 lines)

- 6 navigation items with Lucide icons
- Brand header: "DocIntel AI Platform"
- Footer: user email display + logout button
- Collapsible to icon-only mode

---

### 5.3 Full Application Flow (End-to-End)

```
User opens http://localhost:8080
         │
    ┌─────▼─────┐     Not authenticated
    │  Router    │──────────────────────▶ /login
    │  checks    │
    │  auth      │     Authenticated
    └─────┬─────┘──────────────────────▶ /dashboard
          │
          ▼
   ┌──────────────┐    GET /api/dashboard/stats
   │  Dashboard   │◄──────────────────────────────
   │  (KPIs +     │    { totalInvoices, pendingAmount,
   │  recent docs)│      activeContracts, dueThisWeek }
   └──────────────┘
          │
     User clicks "Upload Document"
          │
          ▼
   ┌──────────────┐
   │  Upload Page │    1. Select type (invoice/contract)
   │              │    2. Drop/select file
   │              │    3. Click "Upload & Extract"
   └──────┬───────┘
          │
          ▼
   POST /api/documents/upload  →  Upload to Supabase Storage
                                   Create document record
          │
          ▼
   POST /api/extract-document  →  Download file → Base64
                                   Send to Gemini AI
                                   Parse JSON response
                                   Convert currency to INR
          │
          ▼
   ┌──────────────┐
   │ Review Popup │    AI-filled fields (editable)
   │              │    Select/create vendor
   │              │    Save or Cancel
   └──────┬───────┘
          │
     ┌────┴────┐
   Save      Cancel
     │          │
     ▼          ▼
   POST        DELETE
   /invoices   /documents/:id
   or          (cleanup)
   /contracts
     │
     ▼
   PATCH /documents/:id/status → "saved"
     │
     ▼
   Data now visible in Invoices/Contracts/Analytics pages
```

---

## Summary — Files by Day

### Day 1 — Planning (Architecture)
| File | Purpose |
|------|---------|
| `package.json` | Dependencies & scripts definition |
| `vite.config.ts` | Build tool configuration |
| `tailwind.config.ts` | CSS framework + custom theme |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` | TypeScript configuration |
| `components.json` | shadcn/ui configuration |
| `index.html` | HTML shell with meta tags |
| `.gitignore` | Git ignore rules |
| `postcss.config.js` | PostCSS plugin chain |
| `eslint.config.js` | Linting rules |
| `vitest.config.ts` | Test framework config |

### Day 2 — Research (APIs)
| File | Purpose |
|------|---------|
| `src/lib/supabase.ts` | Supabase client, API base URL, `apiFetch()` helper |
| `src/contexts/AuthContext.tsx` | Auth state provider (signUp, signIn, signOut) |
| `backend/config.py` | Supabase client configuration with RLS support |
| `backend/routers/auth.py` | JWT validation middleware |
| `backend/currency.py` | Currency research → exchange rates & conversion logic |
| `backend/routers/extraction.py` | Gemini AI API research → prompt design |

### Day 3 — Design (Backend)
| File | Purpose |
|------|---------|
| `backend/main.py` | FastAPI app structure, CORS, router registration |
| `backend/routers/vendors.py` | Vendors API design (3 endpoints) |
| `backend/routers/documents.py` | Documents API design (4 endpoints) |
| `backend/routers/invoices.py` | Invoices API design (4 endpoints) |
| `backend/routers/contracts.py` | Contracts API design (2 endpoints) |
| `backend/routers/dashboard.py` | Dashboard & analytics API design (2 endpoints) |
| `backend/routers/extraction.py` | AI extraction pipeline design |
| `src/lib/api.ts` | Frontend API function signatures & TypeScript interfaces |
| `src/lib/ai.ts` | AI extraction API call design |

### Day 4 — Setup (Environment)
| File | Purpose |
|------|---------|
| `src/index.css` | CSS design tokens (light + dark mode), custom utilities |
| `src/components/ui/*` (49 files) | shadcn/ui component library installation |
| `src/lib/utils.ts` | `cn()` class name merger utility |
| `src/hooks/use-mobile.tsx` | Mobile breakpoint hook |
| `src/hooks/use-toast.ts` | Toast notification hook |
| `backend/.env` | Environment variables (Supabase URL, keys, Gemini key) |
| `backend/requirements.txt` | Python dependencies specification |

### Day 5 — Prototype (Backend)
| File | Purpose |
|------|---------|
| `backend/main.py` | Complete FastAPI app implementation |
| `backend/config.py` | Supabase dual-client implementation |
| `backend/routers/auth.py` | JWT auth dependency implementation |
| `backend/routers/vendors.py` | 3 endpoint implementations |
| `backend/routers/documents.py` | 4 endpoint implementations (upload, delete, status, signed URL) |
| `backend/routers/invoices.py` | 4 endpoint implementations (list, create, delete, status) |
| `backend/routers/contracts.py` | 2 endpoint implementations (list, create) |
| `backend/routers/dashboard.py` | Stats aggregation + analytics query implementation |
| `backend/routers/extraction.py` | Full Gemini AI pipeline (185 lines) |
| `backend/currency.py` | 3 conversion functions implementation |
| `src/App.tsx` | Root routing with auth wrappers |
| `src/pages/Login.tsx` | Login form + auth integration |
| `src/pages/Signup.tsx` | Signup form + auth integration |
| `src/pages/Dashboard.tsx` | 4 KPI cards + recent uploads |
| `src/pages/UploadDocument.tsx` | Full upload → AI → review → save flow (300 lines) |
| `src/pages/Invoices.tsx` | Invoice table with search, filter, status edit, delete |
| `src/pages/Contracts.tsx` | Contract table with search & download |
| `src/pages/Vendors.tsx` | Vendor directory with add/delete |
| `src/pages/Analytics.tsx` | 4 charts with data transformations (374 lines) |
| `src/components/AppSidebar.tsx` | 6-link sidebar navigation |
| `src/components/DashboardLayout.tsx` | App shell layout |
| `src/components/ProtectedRoute.tsx` | Auth guard component |
| `src/components/NavLink.tsx` | Active-aware link component |
| `src/lib/supabase.ts` | `apiFetch()` with Bearer token |
| `src/lib/api.ts` | 15 typed API functions |
| `src/lib/ai.ts` | AI extraction call |

---

> **Total files created/modified:** ~85+
> **Total lines of custom code:** ~3,000 (frontend ~2,500 + backend ~500)
> **Document generated:** February 20, 2026
