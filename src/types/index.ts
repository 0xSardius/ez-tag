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

export type TaggingState =
  | { status: "idle" }
  | { status: "inputting" }
  | { status: "previewing"; session: TaggingSession }
  | { status: "tagging"; session: TaggingSession; currentBatch: number }
  | { status: "complete"; totalTagged: number }
  | { status: "error"; message: string };
