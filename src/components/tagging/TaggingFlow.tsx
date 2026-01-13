"use client";

import { CastUrlInput } from "./CastUrlInput";
import { TagPreview } from "./TagPreview";
import { BatchProgress } from "./BatchProgress";
import { SuccessState } from "./SuccessState";
import { useTagging } from "@/hooks/useTagging";
import type { Template } from "@/types";

interface TaggingFlowProps {
  templates: Template[];
  onReset: () => void;
}

export function TaggingFlow({ templates, onReset }: TaggingFlowProps) {
  const { state, startTagging, sendCurrentBatch, skipCurrentBatch, reset } =
    useTagging();

  const handleCastUrlSubmit = (url: string) => {
    startTagging(templates, url);
  };

  const handleStartTagging = () => {
    sendCurrentBatch();
  };

  const handleTagMore = () => {
    reset();
  };

  const handleDone = () => {
    reset();
    onReset();
  };

  const handleCancel = () => {
    reset();
  };

  // Error state
  if (state.status === "error") {
    return (
      <div className="space-y-4">
        <div className="bg-destructive/10 text-destructive rounded-md p-4 text-sm">
          {state.message}
        </div>
        <CastUrlInput onSubmit={handleCastUrlSubmit} />
      </div>
    );
  }

  // Idle state - show cast URL input
  if (state.status === "idle") {
    return <CastUrlInput onSubmit={handleCastUrlSubmit} />;
  }

  // Preview state
  if (state.status === "previewing") {
    return (
      <>
        <CastUrlInput onSubmit={handleCastUrlSubmit} disabled />
        <TagPreview
          open={true}
          onOpenChange={(open) => !open && reset()}
          session={state.session}
          onStartTagging={handleStartTagging}
        />
      </>
    );
  }

  // Tagging state
  if (state.status === "tagging") {
    return (
      <>
        <CastUrlInput onSubmit={handleCastUrlSubmit} disabled />
        <BatchProgress
          open={true}
          onOpenChange={() => {}}
          session={state.session}
          currentBatch={state.currentBatch}
          onSendBatch={sendCurrentBatch}
          onSkipBatch={skipCurrentBatch}
          onCancel={handleCancel}
        />
      </>
    );
  }

  // Complete state
  if (state.status === "complete") {
    return (
      <>
        <CastUrlInput onSubmit={handleCastUrlSubmit} disabled />
        <SuccessState
          open={true}
          onOpenChange={() => {}}
          totalTagged={state.totalTagged}
          onTagMore={handleTagMore}
          onDone={handleDone}
        />
      </>
    );
  }

  return null;
}
