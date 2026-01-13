"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatBatchAsText } from "@/lib/batching";
import type { TaggingSession } from "@/types";

interface BatchProgressProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: TaggingSession | null;
  currentBatch: number;
  onSendBatch: () => void;
  onSkipBatch: () => void;
  onCancel: () => void;
}

export function BatchProgress({
  open,
  onOpenChange,
  session,
  currentBatch,
  onSendBatch,
  onSkipBatch,
  onCancel,
}: BatchProgressProps) {
  if (!session) return null;

  const totalBatches = session.batches.length;
  const batch = session.batches[currentBatch];
  const progress = ((currentBatch) / totalBatches) * 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Tagging in Progress</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-center text-muted-foreground">
              {currentBatch + 1} of {totalBatches} replies
            </p>
          </div>

          {/* Current batch */}
          {batch && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Current batch:</p>
              <div className="bg-muted rounded-md p-3 font-mono text-sm break-all">
                {formatBatchAsText(batch)}
              </div>
              <p className="text-xs text-muted-foreground">
                {batch.length} {batch.length === 1 ? "mention" : "mentions"}
              </p>
            </div>
          )}

          {/* Instructions */}
          <p className="text-sm text-muted-foreground text-center">
            Click &quot;Send Reply&quot; to open the cast composer
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={onSendBatch} className="w-full">
            Send Reply
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onSkipBatch}
              className="flex-1"
            >
              Skip
            </Button>
            <Button
              variant="outline"
              onClick={onCancel}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
