"use client";

import Script from "next/script";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, User } from "@/types";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          prompt: () => void;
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
  const [loading, setLoading] = React.useState(false);

  const handleGoogleClick = () => {
    if (!clientId || clientId === "your_google_oauth_client_id") {
      toast.error("Google OAuth Client ID is not configured in environment variables.");
      return;
    }

    if (!window.google?.accounts?.id) {
      toast.error("Google Sign-In is still loading. Please try again.");
      return;
    }

    setLoading(true);
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          if (!response.credential) {
            throw new Error("Google sign-in was cancelled");
          }
          const res = await apiFetch<ApiResponse<{ user: User }>>("/auth/google", {
            method: "POST",
            body: { idToken: response.credential },
          });
          toast.success(`Welcome, ${res.data.user.name}`);
          onSuccess(res.data.user);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Google login failed");
        } finally {
          setLoading(false);
        }
      },
    });
    window.google.accounts.id.prompt();
  };

  return (
    <>
      {clientId ? (
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      ) : null}
      <Button
        type="button"
        variant="outline"
        className="w-full"
        isLoading={loading}
        onClick={handleGoogleClick}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        Continue with Google
      </Button>
    </>
  );
}
