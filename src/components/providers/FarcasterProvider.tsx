"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import sdk, { type Context } from "@farcaster/frame-sdk";
import type { User } from "@/types";

interface FarcasterContextType {
  context: Context.MiniAppContext | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

const FarcasterContext = createContext<FarcasterContextType>({
  context: null,
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,
});

export function useFarcaster() {
  const context = useContext(FarcasterContext);
  if (!context) {
    throw new Error("useFarcaster must be used within a FarcasterProvider");
  }
  return context;
}

interface FarcasterProviderProps {
  children: ReactNode;
}

export function FarcasterProvider({ children }: FarcasterProviderProps) {
  const [context, setContext] = useState<Context.MiniAppContext | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const authenticate = useCallback(async (miniAppContext: Context.MiniAppContext) => {
    try {
      // Get user info from context
      const farcasterUser = miniAppContext.user;

      if (!farcasterUser?.fid) {
        throw new Error("No user FID available");
      }

      // Authenticate with our backend
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fid: farcasterUser.fid,
          username: farcasterUser.username,
          displayName: farcasterUser.displayName,
          pfpUrl: farcasterUser.pfpUrl,
        }),
      });

      if (!response.ok) {
        throw new Error("Authentication failed");
      }

      const data = await response.json();
      setUser(data.user);
    } catch (err) {
      console.error("Authentication error:", err);
      setError(err instanceof Error ? err.message : "Authentication failed");
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        // Get miniapp context
        const miniAppContext = await sdk.context;
        setContext(miniAppContext);

        // Authenticate user
        if (miniAppContext) {
          await authenticate(miniAppContext);
        }

        // Signal that the app is ready
        sdk.actions.ready();
      } catch (err) {
        console.error("SDK initialization error:", err);
        setError(err instanceof Error ? err.message : "Failed to initialize");
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, [authenticate]);

  return (
    <FarcasterContext.Provider
      value={{
        context,
        user,
        isLoading,
        isAuthenticated: !!user,
        error,
      }}
    >
      {children}
    </FarcasterContext.Provider>
  );
}
