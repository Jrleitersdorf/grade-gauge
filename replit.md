# Grade Calculator

## Overview

A grade calculator web application that helps students track academic performance across multiple courses. Features include weighted grade categories, drop lowest grades functionality, custom grade scales, and target grade calculations. Built with a React frontend and Express backend using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Local React state for responsive UI (client-side only, no persistence currently)
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Animations**: Framer Motion for smooth UI transitions
- **Theming**: Native dark mode support via CSS custom properties

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints under `/api` prefix
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Data Flow**: Frontend uses local state for responsive UI, with debounced auto-save (800ms) to persist changes to the database. After saving, the app refreshes data from server to sync IDs for newly created items.

### Data Model
Three core entities with cascading relationships:
- **Courses**: Container for grade categories, includes custom grade scales (A/B/C thresholds)
- **Categories**: Weighted grade groupings (e.g., Homework 20%, Exams 50%) with optional drop-lowest functionality
- **Grades**: Individual score entries with value/max points

### Grade Calculation Logic
- Pure math functions in `client/src/lib/grade-math.ts` for consistent calculations
- Supports weighted category averages with normalization
- Drop lowest N grades or manual grade exclusion
- Target grade calculator to determine required scores for desired letter grades

### Visual Indicators for Dropped Grades
- **Auto-dropped grades** (Drop Lowest N): Amber/yellow background with TrendingDown icon
- **Manually excluded grades**: Reduced opacity (50%), line-through text, EyeOff toggle button
- Categories can toggle between auto-drop and manual exclusion modes via settings

### Drag-and-Drop
- Categories support drag-and-drop reordering using @dnd-kit library
- Custom cubic-bezier easing (0.25, 0.8, 0.25, 1) for smooth 200ms transitions

### Build System
- **Development**: Vite dev server with Express middleware integration
- **Production**: esbuild for server bundling, Vite for client build
- **Output**: Server compiled to `dist/index.cjs`, client assets to `dist/public`

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations and schema push (`npm run db:push`)

### Third-Party Libraries
- **Radix UI**: Headless UI primitives for accessible components
- **React Day Picker**: Calendar component
- **Embla Carousel**: Carousel functionality
- **Recharts**: Chart components (available but not actively used in current UI)

### Replit-Specific Integrations
- Custom Vite plugins for development (`@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`)
- Runtime error overlay plugin
- Meta images plugin for OpenGraph image handling with Replit deployment URLs