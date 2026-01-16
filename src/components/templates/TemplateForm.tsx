"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UserSearch } from "./UserSearch";
import type { Template } from "@/types";

interface TemplateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: Template | null;
  onSubmit: (name: string, usernames: string[]) => Promise<void>;
  isSubmitting?: boolean;
}

function parseUsernames(input: string): string[] {
  // Split by newlines, commas, or spaces
  return input
    .split(/[\n,\s]+/)
    .map((u) => u.trim().replace(/^@/, ""))
    .filter((u) => u.length > 0);
}

function formatUsernames(usernames: string[]): string {
  return usernames.map((u) => `@${u}`).join("\n");
}

interface FormContentProps {
  template?: Template | null;
  onSubmit: (name: string, usernames: string[]) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

function FormContent({ template, onSubmit, onCancel, isSubmitting }: FormContentProps) {
  const [name, setName] = useState(template?.name ?? "");
  const [usernamesText, setUsernamesText] = useState(
    template ? formatUsernames(template.usernames) : ""
  );
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!template;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Template name is required");
      return;
    }

    const usernames = parseUsernames(usernamesText);
    if (usernames.length === 0) {
      setError("Add at least one username");
      return;
    }

    try {
      await onSubmit(trimmedName, usernames);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save template");
    }
  };

  const parsedUsernames = parseUsernames(usernamesText);
  const uniqueCount = new Set(parsedUsernames).size;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Edit Template" : "Create Template"}
        </DialogTitle>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Template Name
          </label>
          <Input
            id="name"
            placeholder="e.g., Alpha Group, Collaborators"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">
              Add Users
            </label>
          </div>
          <UserSearch
            onSelect={(username) => {
              const currentUsernames = parseUsernames(usernamesText);
              if (!currentUsernames.includes(username)) {
                setUsernamesText((prev) =>
                  prev ? `${prev}\n@${username}` : `@${username}`
                );
              }
            }}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="usernames" className="text-sm font-medium">
              Usernames
            </label>
            {uniqueCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {uniqueCount} {uniqueCount === 1 ? "user" : "users"}
              </span>
            )}
          </div>
          <Textarea
            id="usernames"
            placeholder="Enter usernames (one per line or comma-separated)&#10;@alice&#10;@bob&#10;@charlie"
            value={usernamesText}
            onChange={(e) => setUsernamesText(e.target.value)}
            disabled={isSubmitting}
            rows={6}
            className="font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground">
            Separate usernames with newlines, commas, or spaces. The @ symbol is optional.
          </p>
        </div>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Save Changes"
              : "Create Template"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function TemplateForm({
  open,
  onOpenChange,
  template,
  onSubmit,
  isSubmitting = false,
}: TemplateFormProps) {
  // Use key to reset form state when dialog opens or template changes
  const formKey = `${open}-${template?.id ?? "new"}`;

  const handleSubmit = async (name: string, usernames: string[]) => {
    await onSubmit(name, usernames);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <FormContent
            key={formKey}
            template={template}
            onSubmit={handleSubmit}
            onCancel={() => onOpenChange(false)}
            isSubmitting={isSubmitting}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
