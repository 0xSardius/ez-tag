"use client";

import { ReactNode } from "react";
import { useFarcaster } from "@/components/providers/FarcasterProvider";

interface AuthGateProps {
  children: ReactNode;
}

function LoadingState() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <div className="flex flex-col items-center gap-2">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading EZ Tag...</p>
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="text-4xl">:(</div>
        <h2 className="text-lg font-semibold">Something went wrong</h2>
        <p className="text-sm text-muted-foreground max-w-xs">{message}</p>
        <p className="text-xs text-muted-foreground mt-2">
          Please open this app from Warpcast.
        </p>
      </div>
    </div>
  );
}

function UnauthenticatedState() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">EZ Tag</h1>
        <p className="text-sm text-muted-foreground max-w-xs">
          Open this app from Warpcast to get started.
        </p>
      </div>
    </div>
  );
}

export function AuthGate({ children }: AuthGateProps) {
  const { isLoading, isAuthenticated, error } = useFarcaster();

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  if (!isAuthenticated) {
    return <UnauthenticatedState />;
  }

  return <>{children}</>;
}
