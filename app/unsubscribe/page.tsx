"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

// Customize these for your project
const BRAND_NAME = "Your App";
const HOME_LINK = "/";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email");
  const tokenParam = searchParams.get("token");
  const tsParam = searchParams.get("ts");

  const [email, setEmail] = useState(emailParam || "");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState(tokenParam || "");
  const [timestamp, setTimestamp] = useState<number | null>(
    tsParam ? Number.parseInt(tsParam, 10) : null
  );

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
    }
    if (tokenParam) {
      setToken(tokenParam);
    }
    if (tsParam) {
      const parsed = Number.parseInt(tsParam, 10);
      setTimestamp(Number.isFinite(parsed) ? parsed : null);
    }
  }, [emailParam, tokenParam, tsParam]);

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          token: token || undefined,
          ts: timestamp ?? undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setSuccessMessage(data.message || "");
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[var(--background)] font-mono overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 flex h-[52px] sm:h-[60px] lg:h-[68px] items-center justify-between border-b border-[var(--terminal-border)] px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href={HOME_LINK} className="text-[var(--brand-primary)] font-medium hover:text-[var(--brand-primary-light)] transition-colors text-sm sm:text-base">
            {BRAND_NAME}
          </Link>
          <div className="size-1.5 sm:size-2 rounded-full bg-[var(--brand-primary-light)] animate-pulse-slow" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-3 sm:px-4 py-3 sm:py-6 overflow-auto">
        <div className="flex w-full max-w-full sm:max-w-[600px] lg:max-w-[672px] flex-col gap-4 sm:gap-6">
          {/* Terminal Window */}
          <div className="border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-3 sm:p-5 lg:p-6">
            {/* Terminal Header */}
            <div className="flex items-center justify-between border-b border-[var(--terminal-border)] pb-3 sm:pb-4">
              <span className="text-[var(--text-muted)] text-xs sm:text-sm">Unsubscribe</span>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="size-2 sm:size-3 rounded-full bg-[var(--status-error)] hover:brightness-110 transition-all cursor-pointer" />
                <div className="size-2 sm:size-3 rounded-full bg-[var(--status-warning)] hover:brightness-110 transition-all cursor-pointer" />
                <div className="size-2 sm:size-3 rounded-full bg-[var(--status-success)] hover:brightness-110 transition-all cursor-pointer" />
              </div>
            </div>

            {/* Terminal Content */}
            <div className="flex flex-col gap-3 sm:gap-4 pt-3 sm:pt-4">
              {!success ? (
                <>
                  {/* Command line */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-[var(--brand-primary-light)]">&gt;</span>
                    <span className="text-[var(--text-primary)] text-sm sm:text-base">unsubscribe --confirm</span>
                    <span className="text-[var(--brand-primary-light)] animate-blink">_</span>
                  </div>

                  {/* Message */}
                  <div className="flex flex-col gap-3 sm:gap-4 border-t border-[var(--terminal-border)] pt-3 sm:pt-4">
                    <p className="text-base sm:text-lg lg:text-xl text-[var(--text-primary)]">
                      Sorry to see you go.
                    </p>
                    <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-5 sm:leading-6">
                      Enter your email below to unsubscribe from our mailing list. If you
                      didn&apos;t open this page from an email, we&apos;ll send you a confirmation
                      link first.
                    </p>
                  </div>

                  {/* Unsubscribe form */}
                  <form onSubmit={handleUnsubscribe} className="flex flex-col gap-3" aria-label="Unsubscribe form" noValidate>
                    {/* Email input row - stacks on mobile */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                      <label htmlFor="unsubscribe-email" className="text-[var(--brand-primary-light)] hidden sm:block">&gt;</label>
                      <div className="flex items-center gap-2 sm:hidden">
                        <span className="text-[var(--brand-primary-light)]">&gt;</span>
                        <span className="text-[var(--text-secondary)] text-xs">Enter email:</span>
                      </div>
                      <input
                        id="unsubscribe-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        disabled={isLoading}
                        aria-label="Email address to unsubscribe"
                        aria-describedby={error ? "unsubscribe-error" : undefined}
                        aria-invalid={error ? "true" : "false"}
                        autoComplete="email"
                        className="flex-1 border-b border-[var(--terminal-border)] bg-transparent px-2 sm:px-3 py-1.5 sm:py-1 text-[var(--text-primary)] text-sm sm:text-base placeholder:text-[var(--text-primary)]/50 focus:border-[var(--brand-primary)] focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <button
                        type="submit"
                        disabled={isLoading}
                        aria-busy={isLoading}
                        className="bg-[var(--status-error)] px-4 py-2 sm:py-1 text-white text-sm sm:text-base hover:bg-[#dc2626] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 w-full sm:w-auto"
                      >
                        {isLoading ? "Unsubscribing..." : "Unsubscribe"}
                      </button>
                    </div>

                    {/* Error message */}
                    {error && (
                      <div id="unsubscribe-error" role="alert" className="flex items-start gap-2 pl-4 sm:pl-6">
                        <span className="text-[var(--status-error)]" aria-hidden="true">x</span>
                        <p className="text-[var(--status-error)] text-xs sm:text-sm">{error}</p>
                      </div>
                    )}

                    {/* Loading state */}
                    {isLoading && (
                      <div role="status" aria-live="polite" className="flex items-center gap-2 pl-4 sm:pl-6">
                        <span className="text-[var(--brand-primary-light)] animate-pulse" aria-hidden="true">*</span>
                        <p className="text-[var(--text-secondary)] text-xs sm:text-sm">
                          Removing you from the mailing list...
                        </p>
                      </div>
                    )}
                  </form>
                </>
              ) : (
                <>
                  {/* Success state */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-[var(--brand-primary-light)]">&gt;</span>
                    <span className="text-[var(--text-primary)] text-sm sm:text-base">unsubscribe --complete</span>
                  </div>

                  <div className="flex flex-col gap-3 sm:gap-4 border-t border-[var(--terminal-border)] pt-3 sm:pt-4">
                    <div className="flex items-start gap-2">
                      <span className="text-[var(--status-success)]" aria-hidden="true">+</span>
                      <p className="text-[var(--status-success)] text-base sm:text-lg">
                        {successMessage || "Request received"}
                      </p>
                    </div>

                    <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-5 sm:leading-6">
                      If your address was subscribed, it will be removed after confirmation.
                    </p>

                    <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-5 sm:leading-6">
                      Want to join? <br />
                      <Link
                        href={HOME_LINK}
                        className="text-[var(--brand-primary-light)] hover:text-[var(--brand-primary-lighter)] underline transition-colors"
                      >
                        Sign up for the mailing list
                      </Link>
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={
      <div className="h-screen bg-[var(--background)] font-mono flex items-center justify-center">
        <div className="text-[var(--brand-primary-light)] animate-pulse text-sm sm:text-base">Loading...</div>
      </div>
    }>
      <UnsubscribeContent />
    </Suspense>
  );
}
