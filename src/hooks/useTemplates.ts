"use client";

import { useState, useCallback } from "react";
import { useFarcaster } from "@/components/providers/FarcasterProvider";
import type { Template } from "@/types";

interface UseTemplatesReturn {
  templates: Template[];
  isLoading: boolean;
  error: string | null;
  fetchTemplates: () => Promise<void>;
  createTemplate: (name: string, usernames: string[]) => Promise<Template | null>;
  updateTemplate: (id: string, data: { name?: string; usernames?: string[]; order?: number }) => Promise<Template | null>;
  deleteTemplate: (id: string) => Promise<boolean>;
}

export function useTemplates(): UseTemplatesReturn {
  const { user } = useFarcaster();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getHeaders = useCallback(() => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (user?.fid) {
      headers["x-farcaster-fid"] = user.fid.toString();
    }
    return headers;
  }, [user?.fid]);

  const fetchTemplates = useCallback(async () => {
    if (!user?.fid) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/templates", {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch templates");
      }

      const data = await response.json();
      setTemplates(data.templates);
    } catch (err) {
      console.error("Error fetching templates:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch templates");
    } finally {
      setIsLoading(false);
    }
  }, [user?.fid, getHeaders]);

  const createTemplate = useCallback(async (name: string, usernames: string[]): Promise<Template | null> => {
    if (!user?.fid) return null;

    setError(null);

    try {
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ name, usernames }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create template");
      }

      const data = await response.json();
      setTemplates((prev) => [...prev, data.template]);
      return data.template;
    } catch (err) {
      console.error("Error creating template:", err);
      setError(err instanceof Error ? err.message : "Failed to create template");
      return null;
    }
  }, [user?.fid, getHeaders]);

  const updateTemplate = useCallback(async (
    id: string,
    updateData: { name?: string; usernames?: string[]; order?: number }
  ): Promise<Template | null> => {
    if (!user?.fid) return null;

    setError(null);

    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update template");
      }

      const data = await response.json();
      setTemplates((prev) =>
        prev.map((t) => (t.id === id ? data.template : t))
      );
      return data.template;
    } catch (err) {
      console.error("Error updating template:", err);
      setError(err instanceof Error ? err.message : "Failed to update template");
      return null;
    }
  }, [user?.fid, getHeaders]);

  const deleteTemplate = useCallback(async (id: string): Promise<boolean> => {
    if (!user?.fid) return false;

    setError(null);

    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete template");
      }

      setTemplates((prev) => prev.filter((t) => t.id !== id));
      return true;
    } catch (err) {
      console.error("Error deleting template:", err);
      setError(err instanceof Error ? err.message : "Failed to delete template");
      return false;
    }
  }, [user?.fid, getHeaders]);

  return {
    templates,
    isLoading,
    error,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
  };
}
