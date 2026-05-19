"use client";

import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Copy,
  Loader2,
  PartyPopper,
  ShieldCheck,
  Tv
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { createEventCode, normalizeCode } from "@/lib/codes";
import { getSupabaseClient, supabaseConfig } from "@/lib/supabase";

type CreatedParty = {
  name: string;
  code: string;
};

type CreateStatus = "idle" | "loading" | "success" | "error";

export default function HomePage() {
  const [partyName, setPartyName] = useState("");
  const [createdParty, setCreatedParty] = useState<CreatedParty | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [status, setStatus] = useState<CreateStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string>(
    supabaseConfig.hasUrl && supabaseConfig.hasAnonKey
      ? "Supabase configuration detected."
      : "Missing Supabase configuration. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
  );

  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const links = useMemo(() => {
    if (!createdParty) {
      return null;
    }

    return {
      upload: `${origin}/upload/${createdParty.code}`,
      slideshow: `${origin}/slideshow/${createdParty.code}`,
      admin: `${origin}/admin/${createdParty.code}`
    };
  }, [createdParty, origin]);

  async function handleCreateParty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = partyName.trim();
    if (!name) {
      setStatus("error");
      setStatusMessage("Give your party a name first.");
      return;
    }

    setIsCreating(true);
    setStatus("loading");
    setStatusMessage("Creating your party and reserving an event code...");

    let supabase;
    try {
      supabase = getSupabaseClient();
    } catch (configError) {
      console.error("Create party failed before Supabase insert:", configError);
      setStatus("error");
      setStatusMessage(
        "Supabase is not configured. Confirm NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set, then restart the dev server."
      );
      setIsCreating(false);
      return;
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = normalizeCode(createEventCode());
      console.info("Creating party: inserting into public.parties with fields", {
        name,
        code
      });

      const { error: insertError } = await supabase.schema("public").from("parties").insert({
        name,
        code
      });

      if (!insertError) {
        setCreatedParty({ name, code });
        setPartyName("");
        setStatus("success");
        setStatusMessage(`Party created. Event code ${code} is ready to share.`);
        setIsCreating(false);
        return;
      }

      console.error("Supabase insert into public.parties failed", {
        table: "public.parties",
        fields: { name, code },
        error: insertError
      });

      if (insertError.code !== "23505") {
        setStatus("error");
        setStatusMessage(insertError.message || "Supabase rejected the party insert.");
        setIsCreating(false);
        return;
      }

      setStatusMessage("That event code already existed. Retrying with a new code...");
    }

    setStatus("error");
    setStatusMessage("Could not create a unique event code. Please try again.");
    setIsCreating(false);
  }

  async function copyLink(value: string) {
    await navigator.clipboard.writeText(value);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#080710] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,111,97,0.34),transparent_28rem),radial-gradient(circle_at_80%_20%,rgba(47,191,155,0.22),transparent_24rem),radial-gradient(circle_at_50%_90%,rgba(124,58,237,0.26),transparent_28rem)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-8 sm:px-8">
      <nav className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/10 text-coral shadow-soft backdrop-blur">
            <PartyPopper className="size-5" />
          </div>
          <span className="text-lg font-semibold text-white">Party Photo Slideshow</span>
        </div>
      </nav>

      <section className="grid flex-1 items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-sm font-medium text-white/75 shadow-sm backdrop-blur">
            <Camera className="size-4 text-coral" />
            Realtime photo wall for your event
          </p>
          <h1 className="max-w-3xl text-5xl font-black leading-none tracking-normal text-white sm:text-6xl lg:text-7xl">
            Let every guest add to the slideshow.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/68">
            Create a party code, share the upload link, and keep an admin view close by
            to remove photos while the big screen updates live.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-white/72 sm:grid-cols-3">
            <Feature icon={<Camera className="size-4" />} label="Open guest uploads" />
            <Feature icon={<Tv className="size-4" />} label="Realtime slideshow" />
            <Feature icon={<ShieldCheck className="size-4" />} label="Host admin cleanup" />
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-[0_24px_90px_rgba(0,0,0,0.38)] backdrop-blur-xl sm:p-7">
          <form onSubmit={handleCreateParty} className="space-y-4">
            <div>
              <label htmlFor="partyName" className="text-sm font-semibold text-white">
                Party name
              </label>
              <input
                id="partyName"
                value={partyName}
                onChange={(event) => setPartyName(event.target.value)}
                placeholder="Maya and Leo's reception"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-white/35 focus:border-mint focus:ring-4 focus:ring-mint/15"
                maxLength={80}
              />
            </div>
            <StatusMessage status={status} message={statusMessage} />
            <button
              type="submit"
              disabled={isCreating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-coral px-4 py-3 font-semibold text-white shadow-lg shadow-coral/20 transition hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCreating ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating party...
                </>
              ) : (
                <>
                  Create party
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          {createdParty && links ? (
            <div className="mt-6 border-t border-white/10 pt-6">
              <div className="mb-4">
                <p className="text-sm text-white/55">Event code</p>
                <p className="mt-1 text-5xl font-black tracking-normal text-mint">{createdParty.code}</p>
              </div>
              <div className="space-y-3">
                <LinkRow label="Guest upload" href={links.upload} onCopy={copyLink} />
                <LinkRow label="Slideshow" href={links.slideshow} onCopy={copyLink} />
                <LinkRow label="Admin" href={links.admin} onCopy={copyLink} />
              </div>
            </div>
          ) : null}
        </div>
      </section>
      </div>
    </main>
  );
}

function Feature({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.08] px-3 py-2 font-medium backdrop-blur">
      <span className="text-mint">{icon}</span>
      {label}
    </div>
  );
}

function StatusMessage({ status, message }: { status: CreateStatus; message: string }) {
  const icon =
    status === "loading" ? (
      <Loader2 className="size-4 animate-spin" />
    ) : status === "success" ? (
      <CheckCircle2 className="size-4" />
    ) : status === "error" ? (
      <AlertTriangle className="size-4" />
    ) : (
      <ShieldCheck className="size-4" />
    );

  const tone =
    status === "success"
      ? "border-mint/30 bg-mint/10 text-mint"
      : status === "error"
        ? "border-red-400/30 bg-red-500/10 text-red-200"
        : status === "loading"
          ? "border-coral/30 bg-coral/10 text-coral"
          : "border-white/10 bg-white/[0.06] text-white/65";

  return (
    <p className={`flex items-start gap-2 rounded-2xl border px-3 py-2 text-sm font-medium ${tone}`}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span>{message}</span>
    </p>
  );
}

function LinkRow({
  label,
  href,
  onCopy
}: {
  label: string;
  href: string;
  onCopy: (value: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/18 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-white/45">{label}</p>
      <div className="mt-2 flex items-center gap-2">
        <Link href={href} className="min-w-0 flex-1 truncate text-sm font-semibold text-mint">
          {href}
        </Link>
        <button
          type="button"
          onClick={() => onCopy(href)}
          title={`Copy ${label} link`}
          className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 text-white transition hover:bg-white hover:text-ink"
        >
          <Copy className="size-4" />
        </button>
      </div>
    </div>
  );
}
