"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { getConversations } from "@/lib/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000";

type AuthStatus = "checking" | "guest" | "authenticated";

function getCookie(name: string): string | null {
  const cookie = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${name}=`));

  return cookie
    ? decodeURIComponent(cookie.substring(name.length + 1))
    : null;
}

async function getCsrfToken(): Promise<string> {
  const response = await fetch(`${API_URL}/api/csrf/`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Could not connect to Django.");
  }

  const token = getCookie("csrftoken");

  if (!token) {
    throw new Error("Could not get the CSRF token.");
  }

  return token;
}

export default function Home() {
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        await getConversations();

        if (!cancelled) {
          setStatus("authenticated");
        }
      } catch (err) {
        if (!cancelled) {
          // An unauthenticated session is expected here.
          if (
            err instanceof Error &&
            err.message.includes("403")
          ) {
            setStatus("guest");
          } else {
            setError("Could not connect to Django. Make sure the backend is running.");
            setStatus("guest");
          }
        }
      }
    }

    void checkSession();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!username.trim() || !password || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const csrfToken = await getCsrfToken();

      const form = new URLSearchParams();
      form.set("username", username.trim());
      form.set("password", password);

      const response = await fetch(`${API_URL}/accounts/login/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "X-CSRFToken": csrfToken,
        },
        body: form.toString(),
      });

      if (!response.ok) {
        throw new Error(`Login request failed: ${response.status}`);
      }

      // Django's existing login view redirects after success.
      // Check the session rather than relying on the HTML response.
      try {
        await getConversations();
      } catch {
        throw new Error("Invalid username or password.");
      }

      setPassword("");
      setStatus("authenticated");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status === "checking") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background px-4">
        <p className="text-sm text-muted-foreground">
          Checking your session...
        </p>
      </main>
    );
  }

  if (status === "authenticated") {
    return <ChatLayout />;
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-muted/40 text-xl font-semibold">
            AI
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to your local AI assistant.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm"
        >
          <div className="space-y-2">
            <label
              htmlFor="username"
              className="text-sm font-medium"
            >
              Username
            </label>

            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              placeholder="Enter your username"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm font-medium"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <a
            href={`${API_URL}/accounts/register/`}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Register
          </a>
        </p>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Powered by Django, Next.js and Ollama
        </p>
      </div>
    </main>
  );
}