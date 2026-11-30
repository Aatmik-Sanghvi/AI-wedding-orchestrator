# AI-Wedding-Orchestrator — Coordinating the Entire Planning Journey

> **Product Stage:** Prototype (Phase 1)  
> **Target User:** B2C Self-Serve for Couples & Families (Indian multi-day weddings)  
> **Platform:** Web App + WhatsApp / SMS Messaging Add-ons  

---

## 1. Executive Summary & Problem Statement

Planning an Indian multi-day wedding involves coordinating dozens of moving parts across multiple ceremonies (Haldi, Mehendi, Sangeet, Baraat, Muhurat/Pheras, Reception), hundreds of guests, and venue catering budgets. Couples and families currently juggle scattered WhatsApp groups, spreadsheets, PDF venue quotes, and manual reminder calls—leading to missed ceremony timings, inaccurate headcounts, and last-minute guest confusion.

**AI Wedding Timeline Orchestrator** centralizes the wedding journey into a single web workspace paired with automated WhatsApp/SMS guest communication:
- **AI Creative Studio:** Generates personalized wedding hashtags and invite banners/posters, ready for one-click WhatsApp and social sharing.
- **Budget-Filtered Venue & Menu Explorer:** Lets couples filter banquet/hotel menus by per-plate budget, view dish-by-dish plate breakdowns, parse uploaded venue PDF quotes, and log tasting requests.
- **Ceremony & Muhurat Master Dashboard:** Acts as the single source of truth for all ceremony start/end times and the auspicious Muhurat window, driving automated guest reminders.
- **Guest RSVP & Reminder Engine:** Imports guest lists, sends a 1-week-prior Yes/No RSVP with full ceremony details (Phase 1), and dispatches timely WhatsApp/SMS reminders before each function.

---

## 2. Scope & Phased Roadmap

### Phase 1: Prototype Scope (Current)
Focused on validating the end-to-end user journey with lightweight, prototype-friendly add-ons:
1. **AI Hashtag & Invite Poster Generator**
   - Input couple names, wedding dates, Muhurat, venue, and vibe/theme.
   - AI generates a shortlist of wedding hashtags and a custom invite banner/poster with the hashtag, dates, Muhurat, and venue baked in.
   - **Sharing:** One-click **Share to WhatsApp** (guest list / groups via `wa.me` / sandbox) and **Download / Share to Instagram & Facebook**.
2. **Banquet & Hotel Menu Discovery (Budget-Filtered)**
   - Pre-seeded realistic dataset of banquet/hotel vegetarian menus with **items per plate + price/plate**.
   - **AI/PDF Quote Parser:** Upload or paste a venue menu PDF/text to extract dishes and per-plate pricing for side-by-side budget comparison.
   - **Food Tasting (Lean):** Simple **"Request Tasting"** button on each menu card to log interest (no full calendar booking engine in Phase 1).
3. **Ceremony & Muhurat Master Dashboard (Event Schedule Only)**
   - Master calendar/timeline of all ceremonies and functions (Haldi, Mehendi, Sangeet, Baraat, Muhurat/Pheras, Reception) with exact start/end times and Muhurat windows.
   - Strictly an **event schedule** used to drive guest-facing itineraries and automated WhatsApp/SMS reminders (no internal family task checklists).
4. **Guest List & 1-Week-Prior Yes/No RSVP**
   - CSV upload or manual guest entry (Name, Phone, WhatsApp opt-in, Group/Side).
   - **1 Week Prior:** Triggers a WhatsApp/SMS RSVP message via test phone/sandbox containing all ceremony details and a **Yes / No** confirmation option (plus a clickable web RSVP link).
5. **Automated Ceremony Reminders (WhatsApp & SMS)**
   - Scheduled reminders dispatched to confirmed/invited guests before each upcoming ceremony with ceremony name, exact time (including Muhurat), and venue details.

### Phase 2: Scale & Production Enhancements
- **Per-Ceremony RSVP Bifurcation:** Split RSVPs by individual function (e.g., Attending Haldi: Yes/No, Sangeet: Yes/No, Muhurat: Yes/No, Reception: Yes/No) to give caterers exact per-event plate counts.
- **Full Food Tasting Scheduler:** Live venue slot availability, date/time picker, and automated tasting confirmations.
- **Production Messaging:** Official Meta WhatsApp Business Cloud API / BSP (e.g., Twilio, Gupshup) with pre-approved utility/marketing templates, delivery receipts, and two-way webhook replies.
- **Direct Social OAuth Publishing:** Native Instagram Graph API / Facebook Pages publishing directly from the web dashboard.

---

## 3. Core User Flows

```mermaid
flowchart TD
    A[Couple Signs Up & Creates Wedding] --> B[Set Ceremonies & Muhurat Window]
    B --> C[AI Creative Studio: Hashtag + Invite Poster]
    C --> D[Share to WhatsApp / Download for IG & FB]
    B --> E[Explore Banquet Menus by Price/Plate Budget]
    E --> F[View Items per Plate / Parse PDF Quote / Request Tasting]
    B --> G[Import Guest List via CSV or Manual Entry]
    G --> H[T-7 Days: Send Yes/No RSVP + Ceremony Details via WhatsApp/SMS]
    H --> I[RSVP Dashboard Updates Headcount]
    B --> J[Event Day: Automated WhatsApp/SMS Ceremony & Muhurat Reminders]
```

### Flow A: Setup, Muhurat & Event Schedule
1. Couple enters wedding title, city, and primary **Muhurat** date/time.
2. Couple adds ceremonies (e.g., Haldi, Mehendi, Sangeet, Muhurat, Reception) with start/end times and venue names.
3. The **Ceremony & Muhurat Dashboard** displays the chronological master schedule and arms the reminder triggers.

### Flow B: AI Hashtag & Poster Creation → Social/WhatsApp Share
1. Couple enters their names, nicknames, and preferred style (Traditional, Minimalist, Royal, Floral).
2. AI generates 5–10 hashtag options; couple picks one.
3. AI generates an invite banner/poster embedding couple names, chosen hashtag, ceremony dates, Muhurat, and venue.
4. Couple clicks **Share to WhatsApp** (opens WhatsApp share / sends via sandbox to guest list) or **Download / Share to Instagram & Facebook**.

### Flow C: Banquet & Hotel Menu Filtering
1. Couple sets a **Max Price per Plate** budget slider (and optional Jain/Pure Veg/cuisine filters).
2. System displays matching pre-seeded banquet/hotel packages showing **exact list of items per plate** and **price/plate**.
3. Optionally, couple uploads/pastes a venue PDF quote; AI extracts items and price/plate into the same comparison view.
4. Couple clicks **Request Tasting** on shortlisted menus to log a tasting inquiry.

### Flow D: 1-Week-Prior RSVP & Ceremony Reminders
1. Couple imports guests via CSV or adds them manually.
2. At **T-7 days** (or via a "Test Trigger" button in the prototype), the system sends a WhatsApp/SMS message with the full ceremony schedule and a **Yes / No** RSVP link/reply.
3. Guest responds **Yes** or **No**; the dashboard updates total expected headcount.
4. Before each ceremony (e.g., T-24h and T-2h), the scheduler sends a **WhatsApp + SMS reminder** with the ceremony name, exact start time/Muhurat, and venue.

---

## 4. Proposed Prototype Architecture & Add-ons

| Layer | Prototype Choice | Purpose & Notes |
| :--- | :--- | :--- |
| **Frontend** | Next.js (React) + Tailwind CSS | Responsive web dashboard for couple setup, menu filtering, creative studio, and RSVP tracking |
| **Backend & DB** | Next.js API Routes + PostgreSQL (Supabase) | Stores weddings, ceremonies, Muhurat, menus, guests, RSVPs, and reminder logs |
| **AI Text & Parsing** | LLM API (Gemini / OpenAI) | Generates wedding hashtags, reminder copy, and parses uploaded venue PDF/text menus into structured JSON |
| **AI Image Gen** | Image Generation API (Imagen / DALL·E / Flux) + Canvas overlay | Generates wedding banner/poster backgrounds with crisp typography overlay for Muhurat, venue, and hashtag |
| **Messaging Add-on** | Twilio Sandbox / Meta WhatsApp Cloud API Test Mode | Sends prototype WhatsApp & SMS messages (RSVP invites + ceremony reminders) to verified test numbers |
| **Web Share** | `wa.me` Deep Links + Native Share / Image Download | Frictionless sharing of hashtags & posters to WhatsApp groups, Instagram, and Facebook |
| **Scheduler** | Cron Job (Vercel Cron / `node-cron`) | Polls upcoming ceremonies and triggers T-7d RSVP and T-24h/T-2h reminders |

---

## 5. High-Level Data Model

```mermaid
erDiagram
    WEDDING ||--o{ CEREMONY : has
    WEDDING ||--o{ GUEST : invites
    WEDDING ||--o{ CREATIVE_ASSET : generates
    WEDDING ||--o{ TASTING_REQUEST : logs
    VENUE_MENU ||--o{ TASTING_REQUEST : receives
    GUEST ||--o{ MESSAGE_LOG : receives

    WEDDING {
        uuid id PK
        string couple_names
        string selected_hashtag
        datetime muhurat_at
        string city
        int max_plate_budget
    }
    CEREMONY {
        uuid id PK
        uuid wedding_id FK
        string name
        datetime start_time
        datetime end_time
        string venue_name
        boolean is_muhurat
    }
    VENUE_MENU {
        uuid id PK
        string venue_name
        string city
        int price_per_plate
        jsonb plate_items
        string source_type
    }
    TASTING_REQUEST {
        uuid id PK
        uuid wedding_id FK
        uuid venue_menu_id FK
        string status
        datetime created_at
    }
    GUEST {
        uuid id PK
        uuid wedding_id FK
        string name
        string phone
        string rsvp_status
        datetime rsvp_updated_at
    }
    CREATIVE_ASSET {
        uuid id PK
        uuid wedding_id FK
        string hashtag
        string poster_url
        datetime created_at
    }
    MESSAGE_LOG {
        uuid id PK
        uuid guest_id FK
        uuid ceremony_id FK
        string channel
        string message_type
        string status
        datetime sent_at
    }
```

---

## 6. Key Prototype Success Metrics

- **Creative Activation:** % of weddings that generate a hashtag + poster and trigger at least one WhatsApp/social share.
- **Budget Match Utility:** % of users who filter banquet menus by price/plate or parse a quote and click **Request Tasting**.
- **RSVP Response Rate:** % of test/invited guests who complete the **Yes/No** RSVP within 48 hours of the T-7d message.
- **Reminder Delivery Reliability:** % of scheduled WhatsApp/SMS ceremony reminders successfully dispatched on time relative to the Ceremony & Muhurat Dashboard.

---

## 7. Next Steps

See [DESIGN.md](./DESIGN.md) for the complete UI/UX wireframe specifications, message templates, API contracts, AI schemas, and sprint execution plan.
