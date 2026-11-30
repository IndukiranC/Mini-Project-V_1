# SmritiSetu: Architecture & Engineering Blueprint
**Smart India Hackathon Problem Statement PS26003**
*AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly in the North Eastern Region*

---

## 1. System Architecture Overview

SmritiSetu is built as an **offline-first Progressive Web Application (PWA)** for elderly users in North East India, backed by a FastAPI microservice and an explainable ML Personal Baseline & Change Engine.

```mermaid
flowchart TD
    subgraph Client["Elder Tablet / Smartphone (Offline-First PWA)"]
        UI["Elder-First UI (Next.js App Router, Tailwind, WCAG AA)"]
        TTS["Web Speech API (Regional Audio / Text-To-Speech)"]
        Games["4 Cognitive Games (Pairs, Go/No-Go, Sequence, Sorting)"]
        DexieDB[("IndexedDB (Dexie.js)\nLocal Sessions, Trials & Sync Queue")]
        SyncManager["Idempotent Background Sync Engine"]
    end

    subgraph Backend["Backend Services (FastAPI)"]
        API["FastAPI REST Endpoints (/sync/sessions, /auth, /memory, /alerts)"]
        AuthModule["JWT & Scoped Role Access (Caregiver PIN & Family Code)"]
        AuditLogger["DPDP 2023 Immutable Audit Logger"]
    end

    subgraph ML["ML Engine (Personal Baseline & Change Detection)"]
        QualityFilter["Session Quality Filter (IsolationForest)"]
        LearningCurve["Hierarchical Learning Curve Model\n(Separates Practice from Decline)"]
        ChangeDetection["CUSUM, EWMA & Bayesian Online Change Point"]
        Explainer["Plain-Language Explainability Engine"]
    end

    subgraph Storage["Persistent Storage"]
        Postgres[("PostgreSQL 16 with pgvector\n(SQLite Fallback for zero-dep dev)")]
    end

    UI --> Games
    Games -->|High-precision ms telemetry| DexieDB
    UI -->|Approved People, Places, Reminders| DexieDB
    DexieDB <--> SyncManager
    SyncManager -->|Idempotent Batched POST /sync/sessions| API
    API --> Postgres
    API --> ML
    ML --> Postgres
    AuthModule --> API
    AuditLogger --> Postgres
```

---

## 2. Offline-First Synchronization Data Flow

Session telemetry is append-only with client-generated UUIDs. No server clock synchronization issues occur because relative millisecond offsets (`stimulus_ts`, `first_touch_ts`, `response_ts`) are captured via `performance.now()`.

```mermaid
sequenceDiagram
    autonumber
    actor Elder as Elder User
    participant PWA as Tablet UI (PWA)
    participant IDB as Local IndexedDB (Dexie)
    participant Sync as Background Sync
    participant API as FastAPI Backend
    participant DB as PostgreSQL / SQLite

    Elder->>PWA: Plays cognitive games offline
    PWA->>IDB: Write Session, GameRuns, and Trials (UUIDs, synced=false)
    Note over PWA,IDB: All telemetry preserved even with zero internet connectivity
    Sync->>Sync: Network connectivity event detected
    Sync->>IDB: Read unsynced sessions and trials
    Sync->>API: POST /sync/sessions (Batched idempotent payload)
    API->>DB: Upsert sessions and trials (skip existing UUIDs)
    API-->>Sync: 200 OK (synced_sessions: count)
    Sync->>IDB: Mark sessions and trials synced=true
```

---

## 3. Elderly-First UX Design Principles

| Requirement | Implementation in SmritiSetu |
|---|---|
| **Minimum Font Size** | Base font configured at **20px** (`1.25rem`), headers up to **40px**. |
| **Minimum Touch Target** | **64px** (`min-h-touch`) on all interactive buttons, tiles, and toggles. |
| **Contrast Ratio** | WCAG AA compliant: Deep Assam Forest Green (`#1B4D3E`, >7:1), Warm Terracotta (`#C86D2C`), near-black body text (`#111827`, >12:1). |
| **One Primary Action** | Clean uncluttered screens with large primary action buttons. |
| **No Countdown Timers** | No ticking clocks, countdown stress, or game-over penalties. |
| **Warm Feedback** | Effort-based encouraging feedback ("Wonderful effort! Playing is great for your well-being"). |
| **Non-Diagnostic Notice** | Prominent medical disclaimer on elder and caregiver screens: *"Support and monitoring only, not a medical diagnosis."* |

---

## 4. North East First Localization Architecture

All text is driven by JSON language packs located in `packages/i18n`:
- **English** (`en`)
- **Hindi** (`hi`)
- **Assamese** (`as`)
- **Mizo** (`lus`)

Adding an additional language (such as Meitei `mni`, Bodo, or Khasi) requires **zero application code changes**—simply add the language JSON pack to `packages/i18n`.

Default cultural card assets (`content/default_cards.json`) celebrate:
- **Rongali Bihu** & **Assamese Gamosa**
- **Mizoram Chapchar Kut** & **Puanchei**
- **Jorhat Tea Garden Harvesters** & **Kaziranga Wildlife**

---

## 5. India DPDP Act 2023 Compliance Matrix

| DPDP 2023 Principle | Platform Technical Implementation |
|---|---|
| **Informed Consent** | Plain-language consent sheet with Web Speech API audio read-aloud before gameplay (`/consent`). |
| **Revocability** | Immediate consent revocation endpoint `/consents/revoke` and local state toggle. |
| **Data Minimisation** | Captures only interaction latency and game response accuracy; no extraneous device trackers. |
| **Access Control** | Role-based authentication (Caregiver PIN & Elder 4-digit family pairing code). |
| **Audit Logging** | Immutable `audit_log` records all data access, pairing, and export actions. |
