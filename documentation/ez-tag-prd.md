# EZ Tag - Product Requirements Document

## Overview

**EZ Tag** is a Farcaster miniapp that solves the 10 @mention limit problem for creators. Users save reusable username templates and tag everyone on any cast with one click - the app batches mentions into multiple reply casts automatically.

### Core Value Proposition

- Save time: No more copy-pasting usernames across multiple replies
- Stay organized: Named templates for different groups (collaborators, holders, community)
- Delight users: Clean UI, instant tagging, zero friction auth

### Target Users

- Farcaster creators announcing content
- Community managers coordinating groups
- Project leads notifying collaborators
- Anyone who regularly tags the same people

---

## Tech Stack

| Layer      | Technology                  | Notes                        |
| ---------- | --------------------------- | ---------------------------- |
| Framework  | Next.js 14+ (App Router)    | Standard setup               |
| Auth       | Farcaster Quick Auth        | Zero-friction FID-based auth |
| Database   | Neon Postgres + Drizzle ORM | Free tier, serverless        |
| Styling    | Tailwind CSS                | Rapid UI development         |
| Posting    | MiniKit `composeCast`       | User confirms each batch     |
| Deployment | Vercel                      | Seamless with Next.js        |

---

## User Flows

### Flow 1: First-Time User

```
1. User opens miniapp from Warpcast
2. Quick Auth automatically authenticates (no prompts)
3. Empty state: "Create your first template"
4. User creates template with name + usernames
5. Template saved, ready to use
```

### Flow 2: Tagging Flow (Core Experience)

```
1. User selects a template (or multiple)
2. User pastes cast URL they want to tag on
3. App validates URL, extracts cast hash
4. Preview shows: "Will post X replies with Y mentions"
5. User clicks "Start Tagging"
6. For each batch of 10:
   - composeCast modal opens with pre-filled @mentions
   - User taps send
   - Next batch loads automatically
7. Success state: "All done! Tagged X people"
```

### Flow 3: Template Management

```
- Create: Name + textarea of usernames (newline or comma separated)
- Edit: Modify name or usernames
- Delete: Confirm modal, then remove
- Reorder: Drag to reorder (stretch goal)
```

---

## Data Model

### Database Schema (Drizzle)

```typescript
// db/schema.ts

import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  fid: integer("fid").notNull().unique(),
  username: text("username"),
  displayName: text("display_name"),
  pfpUrl: text("pfp_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const templates = pgTable("templates", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  name: text("name").notNull(),
  usernames: jsonb("usernames").$type<string[]>().notNull().default([]),
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Index for fast lookups
// CREATE INDEX idx_templates_user_id ON templates(user_id);
```

### Type Definitions

```typescript
// types/index.ts

export interface User {
  id: string;
  fid: number;
  username?: string;
  displayName?: string;
  pfpUrl?: string;
}

export interface Template {
  id: string;
  name: string;
  usernames: string[];
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaggingSession {
  castUrl: string;
  castHash: string;
  templates: Template[];
  totalMentions: number;
  batches: string[][]; // Array of username arrays (max 10 each)
  currentBatchIndex: number;
  completedBatches: number;
}
```

---

## Component Structure

```
app/
├── layout.tsx                 # Root layout with providers
├── page.tsx                   # Main app entry
├── api/
│   ├── auth/
│   │   └── route.ts          # Verify Quick Auth JWT, upsert user
│   └── templates/
│       ├── route.ts          # GET all, POST create
│       └── [id]/
│           └── route.ts      # GET one, PUT update, DELETE
│
components/
├── providers/
│   └── AppProviders.tsx      # Auth context, SDK init
│
├── auth/
│   └── AuthGate.tsx          # Handles auth state, loading
│
├── templates/
│   ├── TemplateList.tsx      # Grid/list of user's templates
│   ├── TemplateCard.tsx      # Individual template display
│   ├── TemplateForm.tsx      # Create/edit form
│   ├── TemplateSelector.tsx  # Multi-select for tagging flow
│   └── EmptyState.tsx        # No templates yet
│
├── tagging/
│   ├── TaggingFlow.tsx       # Main tagging orchestrator
│   ├── CastUrlInput.tsx      # URL input + validation
│   ├── TagPreview.tsx        # Shows batches before starting
│   ├── BatchProgress.tsx     # Current batch / total progress
│   └── SuccessState.tsx      # Completion celebration
│
├── ui/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Modal.tsx
│   ├── Card.tsx
│   └── LoadingSpinner.tsx
│
hooks/
├── useAuth.ts                # Quick Auth hook
├── useTemplates.ts           # Template CRUD operations
├── useTagging.ts             # Tagging flow state machine
└── useCastValidation.ts      # Validate cast URLs

lib/
├── db.ts                     # Drizzle client
├── auth.ts                   # Quick Auth verification
├── cast.ts                   # Cast URL parsing utilities
└── batching.ts               # Username batching logic
```

---

## API Routes

### POST /api/auth

Verify Quick Auth token and upsert user.

```typescript
// Request: Authorization header with Bearer token
// Response:
{
  user: {
    id: string;
    fid: number;
    username?: string;
  }
}
```

### GET /api/templates

Get all templates for authenticated user.

```typescript
// Response:
{
  templates: Template[]
}
```

### POST /api/templates

Create new template.

```typescript
// Request:
{
  name: string;
  usernames: string[];
}

// Response:
{
  template: Template
}
```

### PUT /api/templates/[id]

Update existing template.

```typescript
// Request:
{
  name?: string;
  usernames?: string[];
  order?: number;
}

// Response:
{
  template: Template
}
```

### DELETE /api/templates/[id]

Delete template.

```typescript
// Response:
{
  success: true;
}
```

---

## Core Logic

### Username Batching

```typescript
// lib/batching.ts

const MAX_MENTIONS_PER_CAST = 10;

export function createBatches(usernames: string[]): string[][] {
  const cleaned = usernames
    .map((u) => u.trim().replace(/^@/, "")) // Remove @ prefix if present
    .filter((u) => u.length > 0)
    .filter((u, i, arr) => arr.indexOf(u) === i); // Dedupe

  const batches: string[][] = [];

  for (let i = 0; i < cleaned.length; i += MAX_MENTIONS_PER_CAST) {
    batches.push(cleaned.slice(i, i + MAX_MENTIONS_PER_CAST));
  }

  return batches;
}

export function formatBatchAsText(usernames: string[]): string {
  return usernames.map((u) => `@${u}`).join(" ");
}
```

### Cast URL Parsing

```typescript
// lib/cast.ts

export function parseCastUrl(url: string): { hash: string } | null {
  // Warpcast format: https://warpcast.com/username/0x...
  const warpcastMatch = url.match(/warpcast\.com\/[\w.-]+\/(0x[a-fA-F0-9]+)/);
  if (warpcastMatch) {
    return { hash: warpcastMatch[1] };
  }

  // Direct hash
  if (/^0x[a-fA-F0-9]{40}$/.test(url)) {
    return { hash: url };
  }

  return null;
}
```

### Tagging Flow State

```typescript
// hooks/useTagging.ts

type TaggingState =
  | { status: "idle" }
  | { status: "inputting" } // Entering cast URL
  | { status: "previewing"; session: TaggingSession }
  | { status: "tagging"; session: TaggingSession; currentBatch: number }
  | { status: "complete"; totalTagged: number }
  | { status: "error"; message: string };
```

---

## UI/UX Specifications

### Main Screen Layout

```
┌─────────────────────────────────────┐
│  EZ Tag                    [+ New]  │
├─────────────────────────────────────┤
│                                     │
│  Your Templates                     │
│                                     │
│  ┌─────────────┐ ┌─────────────┐   │
│  │ Alpha Group │ │ Podcast     │   │
│  │ 24 members  │ │ 12 members  │   │
│  │ [Select]    │ │ [Select]    │   │
│  └─────────────┘ └─────────────┘   │
│                                     │
│  ┌─────────────┐                   │
│  │ Holders     │                   │
│  │ 47 members  │                   │
│  │ [Select]    │                   │
│  └─────────────┘                   │
│                                     │
├─────────────────────────────────────┤
│  Selected: Alpha Group (24)         │
│                                     │
│  Cast URL:                          │
│  ┌─────────────────────────────┐   │
│  │ https://warpcast.com/...    │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Preview Tags]                     │
│                                     │
└─────────────────────────────────────┘
```

### Tagging Preview Modal

```
┌─────────────────────────────────────┐
│  Ready to Tag                   [X] │
├─────────────────────────────────────┤
│                                     │
│  Tagging 24 people on:              │
│  "Check out our new..."             │
│                                     │
│  This will post 3 replies:          │
│                                     │
│  Reply 1: @user1 @user2 ... (10)    │
│  Reply 2: @user11 @user12 ... (10)  │
│  Reply 3: @user21 @user22 ... (4)   │
│                                     │
│  You'll confirm each reply.         │
│                                     │
│  [Cancel]          [Start Tagging]  │
│                                     │
└─────────────────────────────────────┘
```

### Progress During Tagging

```
┌─────────────────────────────────────┐
│  Tagging in Progress                │
├─────────────────────────────────────┤
│                                     │
│        ████████░░░░░░░░             │
│           2 of 3 replies            │
│                                     │
│  Waiting for you to send...         │
│                                     │
│  Current batch:                     │
│  @user11 @user12 @user13 ...        │
│                                     │
└─────────────────────────────────────┘
```

### Success State

```
┌─────────────────────────────────────┐
│                                     │
│            ✓                        │
│                                     │
│     All done!                       │
│     Tagged 24 people                │
│                                     │
│     [View Cast]    [Tag More]       │
│                                     │
└─────────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: Foundation (Day 1)

- [ ] Project setup (Next.js, Tailwind, Drizzle)
- [ ] Neon database + schema migration
- [ ] Quick Auth integration
- [ ] Basic layout and routing

### Phase 2: Templates (Day 2)

- [ ] Template CRUD API routes
- [ ] Template list component
- [ ] Create/edit template form
- [ ] Delete confirmation

### Phase 3: Tagging Flow (Day 3)

- [ ] Cast URL input + validation
- [ ] Batching logic
- [ ] Preview modal
- [ ] composeCast integration
- [ ] Progress tracking

### Phase 4: Polish (Day 4)

- [ ] Empty states
- [ ] Loading states
- [ ] Error handling
- [ ] Success animations
- [ ] Mobile responsiveness
- [ ] Manifest + deployment

---

## Farcaster Manifest

```json
{
  "accountAssociation": {
    "header": "...",
    "payload": "...",
    "signature": "..."
  },
  "frame": {
    "version": "1",
    "name": "EZ Tag",
    "iconUrl": "https://eztag.app/icon.png",
    "splashImageUrl": "https://eztag.app/splash.png",
    "splashBackgroundColor": "#000000",
    "homeUrl": "https://eztag.app"
  }
}
```

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://...@ep-xxx.us-east-2.aws.neon.tech/eztag

# App
NEXT_PUBLIC_APP_URL=https://eztag.app
HOSTNAME=eztag.app
```

---

## Success Metrics

- Templates created per user
- Tags sent per session
- Return usage (users who tag more than once)
- Time from open to first tag sent

---

## Future Enhancements (V2+)

- **Smart filters**: Filter by Quotient score, token holdings, channel membership
- **Import from Neynar**: Pull followers, following, channel members
- **Automated posting**: Neynar signer for one-click tagging
- **Template sharing**: Public templates others can copy
- **Analytics**: Track engagement on tagged casts
