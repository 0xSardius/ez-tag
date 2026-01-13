"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isValidCastUrl, parseCastUrl, formatCastUrl } from "@/lib/cast";

interface CastUrlInputProps {
  onSubmit: (url: string) => void;
  disabled?: boolean;
}

export function CastUrlInput({ onSubmit, disabled = false }: CastUrlInputProps) {
  const [url, setUrl] = useState("");

  const isValid = useMemo(
    () => url.trim().length > 0 && isValidCastUrl(url),
    [url]
  );

  const parsed = useMemo(() => (url ? parseCastUrl(url) : null), [url]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onSubmit(url.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <label htmlFor="castUrl" className="text-sm font-medium">
          Cast URL
        </label>
        <Input
          id="castUrl"
          type="text"
          placeholder="https://warpcast.com/username/0x..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={disabled}
          className="font-mono text-sm"
        />
        {url && !isValid && (
          <p className="text-xs text-destructive">
            Enter a valid Warpcast URL or cast hash
          </p>
        )}
        {parsed && (
          <p className="text-xs text-muted-foreground">
            {formatCastUrl(parsed.hash, parsed.username)}
          </p>
        )}
      </div>
      <Button type="submit" disabled={!isValid || disabled} className="w-full">
        Preview Tags
      </Button>
    </form>
  );
}
