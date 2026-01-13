"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatBatchAsText } from "@/lib/batching";
import { formatCastUrl, parseCastUrl } from "@/lib/cast";
import type { TaggingSession } from "@/types";

interface TagPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: TaggingSession | null;
  onStartTagging: () => void;
}

export function TagPreview({
  open,
  onOpenChange,
  session,
  onStartTagging,
}: TagPreviewProps) {
  if (!session) return null;

  const parsed = parseCastUrl(session.castUrl);
  const totalBatches = session.batches.length;
  const totalPeople = session.totalMentions;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ready to Tag</DialogTitle>
          <DialogDescription>
            Tagging {totalPeople} {totalPeople === 1 ? "person" : "people"} on{" "}
            {parsed ? formatCastUrl(parsed.hash, parsed.username) : "cast"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <p className="text-sm font-medium mb-2">
              This will post {totalBatches} {totalBatches === 1 ? "reply" : "replies"}:
            </p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {session.batches.map((batch, index) => (
                <div
                  key={index}
                  className="text-xs bg-muted rounded-md p-2 font-mono"
                >
                  <span className="text-muted-foreground">
                    Reply {index + 1}:
                  </span>{" "}
                  <span className="break-all">
                    {formatBatchAsText(batch)}
                  </span>
                  <span className="text-muted-foreground ml-1">
                    ({batch.length})
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            You&apos;ll confirm each reply before it&apos;s posted.
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onStartTagging}>Start Tagging</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
