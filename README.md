<div align="center">
  <img src="docs/assets/logo.png" alt="SortTrace logo" width="96" height="96" />
  <h1>SortTrace</h1>
  <p>
    <strong>Interactive Sorting Algorithm Visualizer &amp; Complexity Analysis Lab</strong>
  </p>
  <p>
    Step through Quick Sort, Binary Heap Sort, Merge Sort, and Insertion Sort with synchronized trees, live pseudocode tracing, stage-level timing, and 1k–100k scaling benchmarks.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-0f172a?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-5-2563eb?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/FastAPI-Python%203.12-0f172a?style=flat-square&logo=fastapi&logoColor=60a5fa" alt="FastAPI" />
    <img src="https://img.shields.io/badge/SQLite-Embedded-1e293b?style=flat-square&logo=sqlite&logoColor=60a5fa" alt="SQLite" />
    <img src="https://img.shields.io/badge/License-MIT-334155?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Preview

<p align="center">
  <img src="docs/screenshots/quicksort-dark.png" alt="SortTrace Quick Sort visualizer with Hoare split tree and pseudocode trace in Dark Mode" width="100%" />
</p>
<p align="center">
  <sub><strong>Quick Sort Studio (Dark Mode)</strong> — Hoare partitioning split tree, active subarray segments, live pseudocode highlight, and filmstrip scrubber.</sub>
</p>

<br />

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/heapsort-light.png" alt="Binary Heap Sort studio in Frosted Porcelain Light Mode" width="100%" />
      <p align="center"><sub><strong>Binary Heap Sort (Light Mode)</strong> — Synchronized complete binary tree, 1-indexed array, and <code>HEAPIFY</code> trace.</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/race-arena-dark.png" alt="Algorithm Race Arena comparing Quick Sort and Binary Heap Sort side by side" width="100%" />
      <p align="center"><sub><strong>Algorithm Race Arena</strong> — Side-by-side <code>O(n²)</code> vs. <code>O(n log n)</code> race mixing Bars and Tree views.</sub></p>
    </td>
  </tr>
</table>

---

## Features

- **Quick Sort Studio (`/simulator/quicksort`)**
  Step through **Hoare** and **Lomuto** partitioning across five pivot strategies (`leftmost`, `rightmost`, `middle`, `median-of-three`, `random`). Inspect the recursive **Split Tree** (Focus / Full Tree camera modes), test Best, Average, and Worst-Case inputs, and run Fisher-Yates **Shuffle** to see how randomization avoids $O(n^2)$ partitions.
- **Binary Heap Sort Studio (`/simulator/heapsort`)**
  Trace **Phase 1 (`BUILD-HEAP`)** in $O(n)$ and **Phase 2 (`Extract & Heapify`)** in $O(n \log n)$ inside a synchronized binary tree and 1-indexed array. Supports Max-Heap and Min-Heap ordering, curved parent/child linkage arrows (`2i`, `2i+1`) under Matte Bars, and live `HEAP-INSERT` bubble-up tracing.
- **Merge Sort & Insertion Sort Studios (`/simulator/mergesort`, `/simulator/insertionsort`)**
  Visualize symmetric top-down halving and stable merging in Merge Sort ($O(n \log n)$), or key extraction and prefix shifting in Insertion Sort ($O(n)$ on nearly sorted inputs vs. $O(n^2)$ on reversed lists).
- **Algorithm Race Arena & 100k Server Benchmarks (`/arena`)**
  Race **2 to 4 sorting algorithms** simultaneously on identical input with independent per-lane **Bars** or **Tree** views, live comparisons/swaps/compute-time scoreboard, and a Python-backed **1k to 100k scaling benchmark** chart.
- **Interactive Controls & Themes**
  Includes a scrubbable filmstrip timeline with hover previews and keyboard stepping (`Space`, `←`, `→`), fullscreen mode with mouse-wheel content-density zoom, drag-and-drop dataset uploads (`.csv`, `.tsv`, `.json`, `.txt`, `.xlsx`), and **Dark / Light glassmorphism** themes.
- **Optional Accounts & Persistence**
  Run completely locally with instant client-side parsing, or connect the included FastAPI + SQLite backend to parse Excel workbooks, save custom datasets, and persist run history.

---

## Quick Start

### Prerequisites

- **Node.js 20+** (`npm`)
- **Python 3.10+** (`3.12` recommended)

### Windows (One-Click Launcher)

```powershell
git clone https://github.com/asbahkhan67-ctrl/SortTrace.git
cd SortTrace
```

Double-click **`Start-SortTrace.bat`** in the project root (or run `.\start-sorttrace.ps1 -OpenBrowser` in PowerShell). On first launch it automatically sets up `backend/.venv`, installs dependencies, starts FastAPI (`:8000`) and Next.js (`:3000`), and opens **[http://localhost:3000](http://localhost:3000)** once ready.

### Manual Setup (Windows / macOS / Linux)

**1. Start the Backend (`http://localhost:8000`)**

```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\Activate.ps1
# macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Interactive OpenAPI docs are served at `http://localhost:8000/docs`.

**2. Start the Frontend (`http://localhost:3000`)**

```bash
cd frontend
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## Architecture & Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript 5, Tailwind CSS 4 |
| **Visualization & Motion** | Three.js (`@react-three/fiber`, `@react-three/drei`), Framer Motion, GSAP, Recharts, Lucide React |
| **State Management** | Zustand (`useAuthStore`, `useThemeStore`) |
| **Backend API** | FastAPI, Uvicorn, Pydantic v2, OpenPyXL, `python-multipart` |
| **Database** | Embedded SQLite (`backend/sorttrace.db`, auto-initialized on startup) |
| **Testing & Lint** | Vitest (TypeScript engines & geometry), Pytest + HTTPX (REST API), ESLint, `tsc` |

### Project Structure

```text
SortTrace/
├── frontend/             # Next.js 16 app, sorting trace engines, planar tree layouts, and UI
├── backend/              # FastAPI REST API, SQLite persistence, file parsers, and benchmarks
├── docs/                 # Brand logo and README screenshots
├── Start-SortTrace.bat   # One-click Windows launcher
├── start-sorttrace.ps1   # PowerShell setup, port guard, and dev server manager
├── .env.example          # Optional environment configuration template
└── LICENSE               # MIT License
```

---

## Testing & Verification

```bash
# Backend API & benchmark suite
cd backend
pytest -v

# Frontend engine unit tests, typecheck, and lint
cd frontend
npm run test
npx tsc --noEmit
npm run lint
```

---

## Configuration

Copy `.env.example` if you want to customize default runtime settings:

| Variable | Scope | Default | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Frontend | `http://localhost:8000` | Base URL for the FastAPI server |
| `SORTTRACE_SECRET_KEY` | Backend | Dev default | HMAC signing secret for session bearer tokens |
| `SORTTRACE_DB_PATH` | Backend | `backend/sorttrace.db` | Custom file path for the SQLite database |

---

## License

Released under the [MIT License](LICENSE).
