# Frontend & Design System Rules

## Tech Stack
- Framework: Next.js (App Router) with TypeScript (`src/` directory = No)
- Styling: Tailwind CSS v4 (`@import "tailwindcss";` and `@theme inline` in `app/globals.css` — do NOT create `tailwind.config.ts`)
- UI Components: `shadcn/ui` primitives

## Documentation & Design Hierarchy
1. `README.md`: Source of truth for product features, target users, value proposition, and platform requirements.
2. `FIGMA_DESIGN.md`: Baseline layout, section flow, and design intent created prior to Figma.
3. **Figma MCP**: Single source of truth for final visual styling (exact colors, typography, spacing, border radii, and frame layouts). Whenever `FIGMA_DESIGN.md` and Figma MCP differ visually, follow Figma MCP.

## Figma Fidelity & Component Architecture
- Always use the CSS variables, colors, border radii, and font tokens defined in `app/globals.css`. Never invent hex colors or arbitrary Tailwind color classes.
- Break pages into modular section components (e.g., `components/landing/hero.tsx`) rather than monolithic page files.
- When running `/unslop`, preserve exact brand tokens and Figma layout structure while eliminating generic UI boilerplate (unnecessary card borders, ambient glows, uneven spacing).
