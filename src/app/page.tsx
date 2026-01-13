"use client";

import { useEffect, useState } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { useFarcaster } from "@/components/providers/FarcasterProvider";
import { useTemplates } from "@/hooks/useTemplates";
import {
  TemplateList,
  TemplateForm,
  DeleteConfirmDialog,
} from "@/components/templates";
import { TaggingFlow } from "@/components/tagging";
import { Button } from "@/components/ui/button";
import { getTotalUniqueUsernames } from "@/lib/batching";
import type { Template } from "@/types";

function AppContent() {
  const { user } = useFarcaster();
  const {
    templates,
    isLoading,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
  } = useTemplates();

  // UI state
  const [selectedTemplates, setSelectedTemplates] = useState<Template[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [deletingTemplate, setDeletingTemplate] = useState<Template | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTaggingFlow, setShowTaggingFlow] = useState(false);

  // Fetch templates on mount
  useEffect(() => {
    if (user) {
      fetchTemplates();
    }
  }, [user, fetchTemplates]);

  // Handlers
  const handleSelect = (template: Template) => {
    setSelectedTemplates((prev) => {
      const isSelected = prev.some((t) => t.id === template.id);
      if (isSelected) {
        return prev.filter((t) => t.id !== template.id);
      }
      return [...prev, template];
    });
  };

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setIsFormOpen(true);
  };

  const handleDelete = (template: Template) => {
    setDeletingTemplate(template);
  };

  const handleCreateNew = () => {
    setEditingTemplate(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (name: string, usernames: string[]) => {
    setIsSubmitting(true);
    try {
      if (editingTemplate) {
        await updateTemplate(editingTemplate.id, { name, usernames });
      } else {
        await createTemplate(name, usernames);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTemplate) return;
    setIsSubmitting(true);
    try {
      await deleteTemplate(deletingTemplate.id);
      // Remove from selected if it was selected
      setSelectedTemplates((prev) =>
        prev.filter((t) => t.id !== deletingTemplate.id)
      );
    } finally {
      setIsSubmitting(false);
      setDeletingTemplate(null);
    }
  };

  const handleContinueToTag = () => {
    setShowTaggingFlow(true);
  };

  const handleTaggingReset = () => {
    setShowTaggingFlow(false);
    setSelectedTemplates([]);
  };

  const handleBackToTemplates = () => {
    setShowTaggingFlow(false);
  };

  // Calculate total unique members across selected templates
  const totalSelectedMembers = getTotalUniqueUsernames(selectedTemplates);

  // Show tagging flow
  if (showTaggingFlow && selectedTemplates.length > 0) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto flex h-14 items-center gap-4 px-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToTemplates}
              className="gap-1"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back
            </Button>
            <h1 className="text-lg font-semibold">Tag People</h1>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          <div className="mb-6">
            <p className="text-sm text-muted-foreground mb-1">
              Selected: {selectedTemplates.map((t) => t.name).join(", ")}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalSelectedMembers} unique{" "}
              {totalSelectedMembers === 1 ? "person" : "people"} to tag
            </p>
          </div>

          <TaggingFlow
            templates={selectedTemplates}
            onReset={handleTaggingReset}
          />
        </main>
      </div>
    );
  }

  // Show template list
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <h1 className="text-lg font-semibold">EZ Tag</h1>
          <Button size="sm" onClick={handleCreateNew}>
            + New Template
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 pb-24">
        <section className="mb-6">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Your Templates
          </h2>

          <TemplateList
            templates={templates}
            selectedTemplates={selectedTemplates}
            isLoading={isLoading}
            onSelect={handleSelect}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCreateNew={handleCreateNew}
          />
        </section>

        {/* Welcome message with user info */}
        {user && templates.length > 0 && selectedTemplates.length === 0 && (
          <p className="text-xs text-muted-foreground text-center mt-8">
            Logged in as @{user.username || `fid:${user.fid}`}
          </p>
        )}
      </main>

      {/* Selection summary - shown when templates are selected */}
      {selectedTemplates.length > 0 && (
        <section className="fixed bottom-0 left-0 right-0 border-t bg-background p-4">
          <div className="container mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                {selectedTemplates.length}{" "}
                {selectedTemplates.length === 1 ? "template" : "templates"} selected
              </p>
              <p className="text-xs text-muted-foreground">
                {totalSelectedMembers}{" "}
                {totalSelectedMembers === 1 ? "person" : "people"} to tag
              </p>
            </div>
            <Button onClick={handleContinueToTag}>Continue to Tag</Button>
          </div>
        </section>
      )}

      {/* Template form dialog */}
      <TemplateForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        template={editingTemplate}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      {/* Delete confirmation dialog */}
      <DeleteConfirmDialog
        open={!!deletingTemplate}
        onOpenChange={(open) => !open && setDeletingTemplate(null)}
        template={deletingTemplate}
        onConfirm={handleDeleteConfirm}
        isDeleting={isSubmitting}
      />
    </div>
  );
}

export default function Home() {
  return (
    <AuthGate>
      <AppContent />
    </AuthGate>
  );
}
