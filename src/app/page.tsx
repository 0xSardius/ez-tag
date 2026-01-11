"use client";

import { AuthGate } from "@/components/auth/AuthGate";
import { useFarcaster } from "@/components/providers/FarcasterProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function AppContent() {
  const { user } = useFarcaster();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <h1 className="text-lg font-semibold">EZ Tag</h1>
          <Button size="sm">+ New Template</Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <section className="mb-6">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Your Templates
          </h2>

          {/* Empty state - will be replaced with TemplateList component */}
          <Card className="border-dashed">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-base">No templates yet</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Create your first template to start tagging.
              </p>
              <Button>Create Template</Button>
            </CardContent>
          </Card>
        </section>

        {/* Welcome message with user info */}
        {user && (
          <p className="text-xs text-muted-foreground text-center">
            Logged in as @{user.username || `fid:${user.fid}`}
          </p>
        )}
      </main>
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
