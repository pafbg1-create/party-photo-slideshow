"use client";

import { Camera } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getApprovedPhotos } from "@/lib/photos";
import { getSupabaseClient } from "@/lib/supabase";
import type { Party, Photo } from "@/lib/types";

export function SlideshowClient({
  party,
  initialPhotos,
  eventCode,
  errorMessage
}: {
  party: Party | null;
  initialPhotos?: Photo[];
  eventCode?: string;
  errorMessage?: string;
}) {
  const [photos, setPhotos] = useState(() => sanitizePhotos(initialPhotos));
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentPhoto = photos[currentIndex % Math.max(photos.length, 1)];
  const title = party?.name ?? "Slideshow unavailable";
  const code = party?.code ?? eventCode ?? "";

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentIndex((index) => (photos.length ? (index + 1) % photos.length : 0));
    }, 5000);

    return () => window.clearInterval(timer);
  }, [photos.length]);

  useEffect(() => {
    if (!party || errorMessage) {
      return;
    }

    let supabase;
    try {
      supabase = getSupabaseClient();
    } catch (error) {
      console.error("Slideshow realtime setup failed:", error);
      return;
    }

    const channel = supabase
      .channel(`slideshow:${party.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "photos",
          filter: `party_id=eq.${party.id}`
        },
        async () => {
          try {
            const { data, error } = await getApprovedPhotos(party.code);

            if (error) {
              console.error("Slideshow realtime refresh failed:", error);
              return;
            }

            setPhotos(sanitizePhotos(data));
            setCurrentIndex(0);
          } catch (error) {
            console.error("Slideshow realtime refresh crashed:", error);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [errorMessage, party]);

  const hasPhotos = photos.length > 0;
  const counter = useMemo(() => {
    if (!hasPhotos) {
      return "0 photos";
    }

    return `${currentIndex + 1} / ${photos.length}`;
  }, [currentIndex, hasPhotos, photos.length]);

  return (
    <main className="relative grid h-screen w-screen place-items-center overflow-hidden bg-ink text-paper">
      <SlideshowStage>
        {errorMessage ? (
          <div className="relative z-10 grid h-full place-items-center px-6 text-center">
            <div>
              <Camera className="mx-auto size-16 text-mint" />
              <h1 className="mt-5 text-4xl font-black tracking-normal sm:text-6xl">{title}</h1>
              <p className="mt-4 text-xl text-paper/70">{errorMessage}</p>
              {code ? <p className="mt-3 text-lg font-semibold text-coral">Slideshow code: {code}</p> : null}
            </div>
          </div>
        ) : hasPhotos && currentPhoto ? (
          <img
            key={currentPhoto.id}
            src={currentPhoto.image_url}
            alt=""
            className="relative z-10 mx-auto max-h-full max-w-full object-contain transition-opacity duration-700"
          />
        ) : (
          <div className="relative z-10 grid h-full place-items-center px-6 text-center">
            <div>
              <Camera className="mx-auto size-16 text-mint" />
              <h1 className="mt-5 text-4xl font-black tracking-normal sm:text-6xl">{title}</h1>
              <p className="mt-4 text-xl text-paper/70">Waiting for the first photo.</p>
              {code ? <p className="mt-3 text-lg font-semibold text-coral">Upload code: {code}</p> : null}
            </div>
          </div>
        )}
      </SlideshowStage>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-5">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-paper/60">{code}</p>
          <p className="text-2xl font-black tracking-normal">{title}</p>
        </div>
        <p className="rounded-full bg-white/20 px-3 py-1 text-sm font-semibold backdrop-blur">{counter}</p>
      </div>
    </main>
  );
}

function sanitizePhotos(photos?: Photo[] | null) {
  return (photos ?? []).filter((photo) => Boolean(photo?.image_url));
}

function SlideshowStage({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative aspect-video w-[min(100vw,calc(100vh*16/9))] max-w-full overflow-hidden border border-[#c7cdca]/25 bg-[#101712] shadow-[0_0_80px_rgba(0,0,0,0.45)]">
      <img
        src="/graduation-bg.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </section>
  );
}
