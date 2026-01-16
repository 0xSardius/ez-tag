# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` - Start development server (http://localhost:3000)
- `npm run build` - Production build
- `npm run lint` - Run ESLint
- `npx drizzle-kit push` - Push schema changes to database
- `npx drizzle-kit studio` - Open Drizzle Studio for database inspection

## Architecture

EZ Tag is a Farcaster miniapp for batch-tagging users with reusable templates.

**Stack:** Next.js 16 (App Router), React 19, Tailwind CSS 4, Drizzle ORM, Neon Postgres, Farcaster Frame SDK, shadcn/ui, Neynar API

### Core Feature

Users can select templates containing lists of usernames and compose a cast tagging all those users. The app batches mentions (max 10 per cast) and opens the Farcaster cast composer via `sdk.actions.composeCast()`.

### Key Directories

- **src/app/** - App Router pages and API routes
- **src/components/** - React components
  - `providers/` - Context providers (FarcasterProvider)
  - `auth/` - Authentication components (AuthGate)
  - `ui/` - shadcn/ui components
- **src/lib/** - Utilities and database
  - `db/` - Drizzle schema and client
  - `auth.ts` - User authentication helpers
- **src/types/** - TypeScript type definitions

### Database Schema

- `users` - Farcaster user data (fid, username, pfp)
- `templates` - Saved username templates (name, usernames array)

### Farcaster Integration

The app uses `@farcaster/frame-sdk` for MiniKit functionality:
- `FarcasterProvider` initializes SDK and handles auth
- `sdk.actions.ready()` signals app is loaded
- `sdk.actions.composeCast()` opens cast composer (used in tagging flow)

### Neynar API

Used for searching Farcaster users when adding to templates:
- User search endpoint for finding users by username/display name
- Requires `NEYNAR_API_KEY` environment variable

### Path Alias

**@/** maps to **./src/**
