"use client";

import { useState, useCallback } from "react";
import sdk from "@farcaster/frame-sdk";
import { parseCastUrl } from "@/lib/cast";
import { createBatches, formatBatchAsText } from "@/lib/batching";
import type { Template, TaggingState, TaggingSession } from "@/types";

interface UseTaggingReturn {
  state: TaggingState;
  startTagging: (templates: Template[], castUrl: string) => void;
  sendCurrentBatch: () => Promise<void>;
  skipCurrentBatch: () => void;
  reset: () => void;
}

export function useTagging(): UseTaggingReturn {
  const [state, setState] = useState<TaggingState>({ status: "idle" });

  const startTagging = useCallback((templates: Template[], castUrl: string) => {
    const parsed = parseCastUrl(castUrl);

    if (!parsed) {
      setState({ status: "error", message: "Invalid cast URL" });
      return;
    }

    // Merge all usernames from selected templates
    const allUsernames = templates.flatMap((t) => t.usernames);
    const batches = createBatches(allUsernames);

    if (batches.length === 0) {
      setState({ status: "error", message: "No usernames to tag" });
      return;
    }

    const session: TaggingSession = {
      castUrl,
      castHash: parsed.hash,
      templates,
      totalMentions: batches.flat().length,
      batches,
      currentBatchIndex: 0,
      completedBatches: 0,
    };

    setState({ status: "previewing", session });
  }, []);

  const sendCurrentBatch = useCallback(async () => {
    if (state.status !== "tagging" && state.status !== "previewing") {
      return;
    }

    const session = state.status === "previewing"
      ? state.session
      : state.session;

    const currentBatchIndex = state.status === "previewing"
      ? 0
      : state.currentBatch;

    // Move to tagging state if coming from preview
    if (state.status === "previewing") {
      setState({
        status: "tagging",
        session,
        currentBatch: 0,
      });
    }

    const batch = session.batches[currentBatchIndex];
    if (!batch) {
      // All batches done
      setState({
        status: "complete",
        totalTagged: session.totalMentions,
      });
      return;
    }

    const text = formatBatchAsText(batch);

    try {
      // Open compose cast with the batch text as a reply
      await sdk.actions.composeCast({
        text,
        parent: {
          type: "cast",
          hash: session.castHash,
        },
      });

      // Move to next batch
      const nextBatchIndex = currentBatchIndex + 1;

      if (nextBatchIndex >= session.batches.length) {
        // All done
        setState({
          status: "complete",
          totalTagged: session.totalMentions,
        });
      } else {
        setState({
          status: "tagging",
          session: {
            ...session,
            completedBatches: nextBatchIndex,
          },
          currentBatch: nextBatchIndex,
        });
      }
    } catch (error) {
      console.error("Error composing cast:", error);
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Failed to send cast",
      });
    }
  }, [state]);

  const skipCurrentBatch = useCallback(() => {
    if (state.status !== "tagging") {
      return;
    }

    const { session, currentBatch } = state;
    const nextBatchIndex = currentBatch + 1;

    if (nextBatchIndex >= session.batches.length) {
      setState({
        status: "complete",
        totalTagged: session.totalMentions,
      });
    } else {
      setState({
        status: "tagging",
        session,
        currentBatch: nextBatchIndex,
      });
    }
  }, [state]);

  const reset = useCallback(() => {
    setState({ status: "idle" });
  }, []);

  return {
    state,
    startTagging,
    sendCurrentBatch,
    skipCurrentBatch,
    reset,
  };
}
