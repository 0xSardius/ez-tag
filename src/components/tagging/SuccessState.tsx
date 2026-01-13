"use client";

import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface SuccessStateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  totalTagged: number;
  onTagMore: () => void;
  onDone: () => void;
}

export function SuccessState({
  open,
  onOpenChange,
  totalTagged,
  onTagMore,
  onDone,
}: SuccessStateProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <div className="flex flex-col items-center justify-center py-8 space-y-4">
          {/* Success icon */}
          <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <svg
              className="h-8 w-8 text-green-600 dark:text-green-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <div className="text-center space-y-1">
            <h2 className="text-xl font-semibold">All done!</h2>
            <p className="text-muted-foreground">
              Tagged {totalTagged} {totalTagged === 1 ? "person" : "people"}
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onTagMore}>
              Tag More
            </Button>
            <Button onClick={onDone}>Done</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
