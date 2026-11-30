# AI Wedding Timeline Orchestrator — Design & Development Handoff (`DESIGN.md`)

> **Companion Doc:** See [README.md](./README.md) for product overview, Phase 1 vs. Phase 2 scope, and high-level user flows.  
> **Purpose:** Actionable blueprint to move directly into **UI/UX Design** (wireframes, component specs, states) and then **Engineering Development** (API contracts, AI schemas, database, messaging sandbox, and sprint milestones).

---

## 1. Information Architecture (Navigation & Screens)

```mermaid
flowchart LR
    NAV[Top / Side Navigation] --> S1[1. Ceremony & Muhurat Dashboard]
    NAV --> S2[2. AI Creative Studio]
    NAV --> S3[3. Banquet & Menu Explorer]
    NAV --> S4[4. Guest List & RSVPs]
    NAV --> S5[5. Reminder Logs & Settings]
    S4 -.-> S6[Public Guest RSVP Page /rsvp/:token]
```

---

## 2. UI/UX Design Specifications (Screen-by-Screen)

Designers should create responsive web wireframes/mockups (web-app-first, fully mobile-responsive across all 6 screens including the public RSVP page) covering the following 6 screens and their **Empty, Loading, Success, and Error states**.

### Screen 1: Onboarding & Ceremony/Muhurat Dashboard (Home)
- **Purpose:** Single source of truth for all ceremonies, functions, and the auspicious Muhurat window. *(Event Schedule Only — no internal family task checklists.)*
- **Key UI Components:**
  - **Wedding Header Card:** Couple Names, City, Selected Hashtag badge, Countdown to Muhurat, and quick stats (`Total Ceremonies`, `Confirmed Guests`, `Pending RSVPs`).
  - **Add Ceremony / Edit Muhurat Modal:**
    - Fields: `Ceremony Name` (preset chips: Haldi, Mehendi, Sangeet, Baraat, Muhurat/Pheras, Reception, or Custom), `Date`, `Start Time`, `End Time`, `Venue Name & Address`, `Is Muhurat?` (toggle that highlights the card with an auspicious gold/amber badge).
  - **Chronological Timeline / Calendar View:**
    - Cards sorted by `start_time`.
    - Each card displays: Ceremony Name, Muhurat badge (if applicable), Date & Time range, Venue, and **Next Scheduled Reminder** badge (e.g., `WhatsApp at T-24h`).
- **States to Design:**
  - *Empty State:* Guided prompt to set the Muhurat date/time first, then add ceremonies.
  - *Validation:* Warn if two ceremonies overlap in time.

### Screen 2: AI Creative Studio (Hashtags & Invite Poster)
- **Purpose:** Generate wedding hashtags and a shareable invite banner/poster.
- **Key UI Components:**
  - **Left Panel (Inputs):**
    - Couple Names / Nicknames, Vibe/Theme selector (`Traditional`, `Royal`, `Minimalist`, `Floral`, `Fun/Quirky`), auto-pulled `Muhurat`, `Dates`, `Venue`.
    - Primary CTA: **Generate Hashtags**.
  - **Hashtag Picker:** Displays 6–8 AI-generated hashtags; user selects 1 active hashtag (saved to Wedding profile).
  - **Right Panel (Poster Generator & Preview):**
    - Theme/Style selector + **Generate Invite Poster** CTA.
    - Live Poster Preview Canvas showing AI-generated artwork with crisp, readable text overlay (`Couple Names`, `#SelectedHashtag`, `Dates & Muhurat`, `Venue`).
    - **Action Bar:**
      - `Share to WhatsApp` (opens WhatsApp share / triggers sandbox broadcast to guest list).
      - `Download PNG` (for Instagram/Facebook upload).
      - `Share to Instagram / Facebook` (opens social share / copy caption with hashtag).
- **States to Design:**
  - *Loading State:* Skeleton shimmer during AI image generation (5–10s).
  - *Error State:* Retry button if AI generation fails.

### Screen 3: Banquet & Hotel Menu Explorer
- **Purpose:** Filter venue menus by per-plate budget, inspect exact plate items, parse custom PDF quotes, and log tasting requests.
- **Key UI Components:**
  - **Filter Bar:**
    - `Max Price per Plate` slider / numeric input (e.g., ₹800 – ₹5,000+).
    - `City` dropdown, `Dietary / Cuisine` pills (`All Veg`, `Pure Veg`, `Jain Friendly`, `North Indian`, `South Indian`, `Multi-Cuisine`).
    - Secondary CTA: **Upload Venue Quote (PDF / Paste Text)** → opens AI Parser modal.
  - **Menu Cards Grid:**
    - Displays: `Venue Name`, `City`, `Price per Plate (₹)`, `Dietary / Cuisine Tag`, and **Items Included in Plate** (grouped by Starters, Mains, Breads/Rice, Desserts, Live Counters).
    - Primary CTA on card: **Request Tasting** (switches to `Tasting Requested ✓` state once clicked and logs a `TASTING_REQUEST`).
- **AI Quote Parser Modal:**
  - Dropzone for PDF or textarea to paste raw menu text → displays extracted `Venue Name`, `Price/Plate`, and `Plate Items` for user confirmation before saving to comparison grid.
- **States to Design:**
  - *Empty Filter State:* "No menus under ₹X/plate. Try increasing your budget or upload a custom venue quote."

### Screen 4: Guest List & RSVP Tracker
- **Purpose:** Manage individual guest lists (Bride's list and Groom's list separately, since invitations are sent per individual guest list rather than as one combined list) and trigger/track the 1-week-prior Yes/No WhatsApp RSVP.
- **Key UI Components:**
  - **Individual Guest List Tabs:** `Bride's Guest List` | `Groom's Guest List` (each list has its own independent import, KPI counts, and WhatsApp blast trigger).
  - **KPI Summary Bar (per selected list):** `Total Invited`, `Confirmed (Yes)`, `Declined (No)`, `Pending`.
  - **Import & Add Bar:** `Upload CSV` (into the selected individual list, with downloadable sample CSV template), `+ Add Guest` button, and **Prototype Action: `Trigger T-7d WhatsApp RSVP Blast (Sandbox)`**.
  - **Guest Table:** Columns: `Name`, `Phone`, `Guest List` (`Bride's List` / `Groom's List`), `Group` (`Family` / `Friend` / `VIP`), `RSVP Status` (`Pending` / `Yes` / `No` pill), `Last WhatsApp Sent`, `Copy Personal RSVP Link`.
- **States to Design:**
  - *CSV Validation State:* Highlight rows with invalid phone numbers (require country code, e.g., `+91`).

### Screen 5: Public Guest RSVP Page (`/rsvp/:token`) — *Web-First, Mobile-Responsive*
- **Purpose:** Clean, zero-login web page (responsive across desktop and mobile) opened from WhatsApp links.
- **Key UI Components:**
  - Header with Couple Names, `#SelectedHashtag`, and Poster thumbnail.
  - **Full Ceremony Schedule List** (all functions, dates, times, Muhurat highlight, and venues).
  - **Two Large Tap Buttons:** `Yes, I'll be there` / `Sorry, can't make it` (Phase 1: wedding-level Yes/No; Phase 2 note: will expand to per-ceremony toggles).
  - Confirmation state: "Thank you! You'll receive WhatsApp reminders before each ceremony."

### Screen 6: Reminder Logs & Messaging Sandbox
- **Purpose:** Visibility into scheduled and sent WhatsApp messages *(SMS deferred to Phase 2)*.
- **Key UI Components:**
  - **Upcoming Scheduled Jobs:** e.g., `Haldi Reminder (T-24h)` — `Scheduled for Nov 19, 10:00 AM` + **Prototype Action: `Send Test WhatsApp Reminder Now`**.
  - **Delivery Log Table:** `Guest`, `Guest List`, `Channel` (`WhatsApp`), `Type` (`RSVP` / `Reminder`), `Ceremony`, `Status` (`Queued` / `Sent` / `Failed`), `Timestamp`.

---

## 3. WhatsApp Message Templates (Copy for Design & Dev)

### 3.1 Hashtag & Poster Invitation Share
> 🎉 *We're getting married!* 🎉  
> Join **{CoupleNames}** as we celebrate our wedding!  
> 📅 **Muhurat:** {MuhuratDateTime}  
> 📍 **Venue:** {PrimaryVenue}  
> ✨ Use our official wedding hashtag: **{SelectedHashtag}**  
> *(Attached: AI-generated Invite Poster)*

### 3.2 T-7 Days RSVP Confirmation (WhatsApp)
> Namaste **{GuestName}**! 🙏  
> We are just 1 week away from **{CoupleNames}'s** wedding (**{SelectedHashtag}**)!  
> Here is the ceremony schedule:  
> • Haldi: {HaldiDateTime} — {HaldiVenue}  
> • Sangeet: {SangeetDateTime} — {SangeetVenue}  
> • **Muhurat (Pheras):** {MuhuratDateTime} — {MuhuratVenue}  
> • Reception: {ReceptionDateTime} — {ReceptionVenue}  
>  
> Please confirm your attendance by replying **YES** or **NO**, or tap here: {PersonalRSVPLink}

### 3.3 Ceremony Reminder (T-24h / T-2h via WhatsApp)
> ⏰ **Reminder: {CeremonyName}**  
> Hi **{GuestName}**, we can't wait to celebrate **{CeremonyName}** with you!  
> 🕒 **Time:** {StartTime} *(Muhurat: {MuhuratTime} if applicable)*  
> 📍 **Venue:** {VenueName}, {VenueAddress}  
> See you there! — **{CoupleNames}** ({SelectedHashtag})

---

## 4. Engineering & Development Specifications

### 4.1 Recommended Tech Stack (Phase 1 Prototype)
- **Frontend:** Next.js (App Router, TypeScript) + Tailwind CSS + Lucide Icons
- **Backend & Database:** Next.js API Routes + PostgreSQL (Supabase) + Prisma / Drizzle ORM
- **AI Services:**
  - LLM (`Gemini` or `OpenAI`) for Hashtag generation & PDF/Text Menu extraction
  - Image Gen (`Imagen` / `DALL·E` / `Flux`) + HTML5 Canvas / Satori for crisp typography overlay
- **Messaging Add-on:** Twilio Programmable Messaging (WhatsApp Sandbox) or Meta WhatsApp Cloud API (Test Mode) — *WhatsApp only in Phase 1; SMS deferred to Phase 2*
- **Scheduler:** `node-cron` (local/VM) or Vercel Cron (`/api/cron/reminders`)

### 4.2 Database Schema (ERD)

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
        datetime created_at
    }
    CEREMONY {
        uuid id PK
        uuid wedding_id FK
        string name
        datetime start_time
        datetime end_time
        string venue_name
        string venue_address
        boolean is_muhurat
    }
    VENUE_MENU {
        uuid id PK
        string venue_name
        string city
        string dietary_type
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
        string invited_by
        string group_tag
        string rsvp_token
        string rsvp_status
        datetime rsvp_updated_at
    }
    CREATIVE_ASSET {
        uuid id PK
        uuid wedding_id FK
        string hashtag
        string theme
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

### 4.3 Core REST API Endpoints

| Domain | Method & Path | Purpose |
| :--- | :--- | :--- |
| **Wedding & Schedule** | `POST /api/weddings` | Create wedding profile + Muhurat |
| | `GET /api/weddings/:id/ceremonies` | Fetch chronological ceremony schedule |
| | `POST /api/weddings/:id/ceremonies` | Add ceremony (Haldi, Sangeet, Muhurat, etc.) |
| **AI Creative Studio** | `POST /api/ai/hashtags` | Generate 6–8 hashtag options from names & vibe |
| | `POST /api/ai/poster` | Generate invite poster image + text overlay |
| **Menus & Tasting** | `GET /api/menus?maxPrice=1800&city=Jaipur` | Filter pre-seeded + parsed menus by price/plate |
| | `POST /api/menus/parse` | Parse uploaded PDF/text venue quote into structured JSON |
| | `POST /api/tasting-requests` | Log "Request Tasting" inquiry for a menu |
| **Guests & RSVP** | `POST /api/weddings/:id/guests/import` | Bulk CSV or single guest import (scoped to `invited_by`: Bride/Groom list) |
| | `POST /api/weddings/:id/rsvp/blast` | Trigger T-7d WhatsApp RSVP for a specific guest list (Sandbox/Test) |
| | `GET /api/rsvp/:token` | Fetch ceremony schedule for public guest RSVP page |
| | `POST /api/rsvp/:token` | Submit guest Yes/No RSVP |
| | `POST /api/webhooks/whatsapp` | Handle incoming `YES`/`NO` WhatsApp replies |
| **Reminders** | `POST /api/cron/reminders` | Check upcoming ceremonies & dispatch WhatsApp reminders |

### 4.4 AI Structured Output Schema (Menu PDF/Text Parser)
`POST /api/menus/parse` must instruct the LLM to return strict JSON:
```json
{
  "venue_name": "Royal Orchid Banquet",
  "city": "Jaipur",
  "dietary_type": "Pure Veg",
  "price_per_plate": 1650,
  "plate_items": {
    "starters": ["Paneer Tikka", "Hara Bhara Kabab", "Crispy Corn"],
    "mains": ["Dal Makhani", "Paneer Lababdar", "Mix Veg"],
    "breads_and_rice": ["Butter Naan", "Jeera Rice"],
    "desserts": ["Gulab Jamun", "Moong Dal Halwa"]
  }
}
```

### 4.5 Required Environment Variables
```env
DATABASE_URL=postgresql://...
LLM_API_KEY=...
IMAGE_GEN_API_KEY=...
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 5. Design-to-Development Execution Plan

1. **Stage 1 — UI/UX Design:**
   - Produce wireframes & high-fidelity mockups for Screens 1–6 (web-app-first + mobile-responsive views, including Empty/Loading/Error states).
   - Designate poster layout templates so AI background art leaves clean safe-zones for text overlays.
2. **Stage 2 — Backend, DB & Seed Data:**
   - Set up PostgreSQL schema and seed 10–15 realistic vegetarian banquet/hotel menus across multiple price tiers (₹800–₹4,500/plate).
   - Build CRUD APIs for Weddings, Ceremonies, Guests, Menus, and Tasting Requests.
3. **Stage 3 — AI & Creative Integrations:**
   - Wire Hashtag generator, Poster generator + text overlay, and PDF/Text Menu parser.
4. **Stage 4 — Messaging Sandbox & Scheduler:**
   - Connect Twilio/Meta Sandbox for WhatsApp delivery, `wa.me` share links, `/rsvp/:token` page, and cron-based ceremony reminders *(SMS deferred to Phase 2)*.
5. **Stage 5 — End-to-End Prototype Demo & QA:**
   - Verify full flow: Set Muhurat → Generate Hashtag & Poster → Share to WhatsApp → Filter Menus & Request Tasting → Import Guests → Trigger T-7d Yes/No RSVP → Trigger Ceremony Reminder.
