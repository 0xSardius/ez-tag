"use client";

import { TemplateCard } from "./TemplateCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Template } from "@/types";

interface TemplateListProps {
  templates: Template[];
  selectedTemplates: Template[];
  isLoading?: boolean;
  onSelect: (template: Template) => void;
  onEdit: (template: Template) => void;
  onDelete: (template: Template) => void;
  onCreateNew: () => void;
}

function EmptyState({ onCreateNew }: { onCreateNew: () => void }) {
  return (
    <Card className="border-dashed">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-base">No templates yet</CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <p className="text-sm text-muted-foreground mb-4">
          Create your first template to start tagging.
        </p>
        <Button onClick={onCreateNew}>Create Template</Button>
      </CardContent>
    </Card>
  );
}

function LoadingState() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[1, 2].map((i) => (
        <Card key={i} className="animate-pulse">
          <CardHeader className="pb-2">
            <div className="h-5 bg-muted rounded w-24" />
          </CardHeader>
          <CardContent>
            <div className="h-4 bg-muted rounded w-16 mb-3" />
            <div className="flex gap-2">
              <div className="h-8 bg-muted rounded flex-1" />
              <div className="h-8 bg-muted rounded w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function TemplateList({
  templates,
  selectedTemplates,
  isLoading,
  onSelect,
  onEdit,
  onDelete,
  onCreateNew,
}: TemplateListProps) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (templates.length === 0) {
    return <EmptyState onCreateNew={onCreateNew} />;
  }

  const selectedIds = new Set(selectedTemplates.map((t) => t.id));

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          isSelected={selectedIds.has(template.id)}
          onSelect={onSelect}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
