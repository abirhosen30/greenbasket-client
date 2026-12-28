"use client";

import Script from "next/script";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { ApiResponse, User } from "@/types";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
            ux_mode?: "popup" | "redirect";
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              shape?: "pill" | "rectangular" | "circle" | "square";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              width?: number;
            }
          ) => void;
          prompt: (
            momentListener?: (notification: {
              isNotDisplayed: () => boolean;
              isSkippedMoment: () => boolean;
              isDismissedMoment: () => boolean;
            }) => void
          ) => void;
        };
      };
    };
  }
}

interface GoogleLoginButtonProps {
  onSuccess: (user: User) => void;
}

export function GoogleLoginButton({ onSuccess }: GoogleLoginButtonProps) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
  const isConfigured = Boolean(clientId && clientId !== "your_google_oauth_client_id");
  const [scriptLoaded, setScriptLoaded] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const buttonContainerRef = React.useRef<HTMLDivElement | null>(null);
  const onSuccessRef = React.useRef(onSuccess);

  React.useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  const initAndRender = React.useCallback(() => {
    if (!isConfigured || !window.google?.accounts?.id || !buttonContainerRef.current) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      ux_mode: "popup",
      callback: async (response) => {
        setLoading(true);
        try {
          if (!response.credential) {
            throw new Error("Google sign-in was cancelled");
          }
          const { error } = await authClient.signIn.social({
            provider: "google",
            idToken: { token: response.credential },
          });
          if (error) {
            throw new Error(error.message || "Google login failed");
          }
          const res = await apiFetch<ApiResponse<User>>("/auth/me");
          toast.success(`Welcome, ${res.data.name}`);
          onSuccessRef.current(res.data);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Google login failed");
        } finally {
          setLoading(false);
        }
      },
    });

    buttonContainerRef.current.innerHTML = "";
    const width = Math.min(Math.max(buttonContainerRef.current.offsetWidth || 320, 220), 400);
    window.google.accounts.id.renderButton(buttonContainerRef.current, {
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      width,
    });
  }, [clientId, isConfigured]);

  React.useEffect(() => {
    if (scriptLoaded || window.google?.accounts?.id) {
      initAndRender();
    }
  }, [scriptLoaded, initAndRender]);

  if (!isConfigured) {
    return (
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() =>
          toast.error("Google OAuth Client ID is not configured in NEXT_PUBLIC_GOOGLE_CLIENT_ID.")
        }
      >
        Continue with Google
      </Button>
    );
  }

  return (
    <div className="w-full">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />
      <div className="flex flex-col items-center">
        <div
          ref={buttonContainerRef}
          className="flex min-h-[42px] w-full items-center justify-center"
        />
        {loading ? (
          <p className="mt-2 text-xs text-[var(--gb-text-secondary)]">
            Completing Google sign-in...
          </p>
        ) : null}
      </div>
    </div>
  );
}
