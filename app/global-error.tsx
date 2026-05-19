"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary caught an error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="min-h-screen overflow-hidden bg-[#080710] text-white">
          <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,111,97,0.34),transparent_28rem),radial-gradient(circle_at_80%_20%,rgba(47,191,155,0.22),transparent_24rem),radial-gradient(circle_at_50%_90%,rgba(124,58,237,0.26),transparent_28rem)]" />
          <section className="relative mx-auto grid min-h-screen w-full max-w-3xl place-items-center px-5 py-10 text-center">
            <div className="w-full rounded-[2rem] border border-white/10 bg-white/[0.08] p-7 shadow-[0_24px_90px_rgba(0,0,0,0.38)] backdrop-blur-xl">
              <AlertTriangle className="mx-auto size-12 text-coral" />
              <h1 className="mt-5 text-4xl font-black tracking-normal text-white">
                Something needs a refresh.
              </h1>
              <p className="mt-3 text-white/68">
                The app shell recovered an error. Refresh this view to keep going.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-coral px-4 py-3 font-semibold text-white shadow-lg shadow-coral/20 transition hover:bg-coral/90"
              >
                <RefreshCw className="size-4" />
                Refresh view
              </button>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
