"use client";

import { RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getAdminPhotos, removePhoto } from "@/lib/photos";
import { getSupabaseClient } from "@/lib/supabase";
import type { Party, Photo } from "@/lib/types";

export function AdminClient({ party, initialPhotos }: { party: Party; initialPhotos: Photo[] }) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshPhotos = useCallback(async () => {
    setIsRefreshing(true);
    const { data, error: refreshError } = await getAdminPhotos(party.code);
    setPhotos(data ?? []);
    setError(refreshError?.message ?? null);
    setIsRefreshing(false);
  }, [party.code]);

  async function handleDelete(photo: Photo) {
    setDeletingId(photo.id);
    setError(null);

    const { error: deleteError } = await removePhoto(photo);

    if (deleteError) {
      setError(deleteError.message);
      setDeletingId(null);
      return;
    }

    setPhotos((current) => current.filter((item) => item.id !== photo.id));
    setDeletingId(null);
  }

  useEffect(() => {
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel(`admin:${party.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "photos",
          filter: `party_id=eq.${party.id}`
        },
        () => {
          refreshPhotos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [party.id, refreshPhotos]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8 sm:px-8">
      <header className="flex flex-col gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/" className="text-sm font-semibold text-ink/60 transition hover:text-ink">
            Party Photo Slideshow
          </Link>
          <h1 className="mt-3 text-4xl font-black tracking-normal text-ink sm:text-5xl">{party.name}</h1>
          <p className="mt-2 text-ink/60">Admin for event code {party.code}</p>
        </div>
        <button
          type="button"
          onClick={refreshPhotos}
          disabled={isRefreshing}
          title="Refresh photos"
          className="inline-flex items-center justify-center gap-2 rounded-md border border-ink/10 bg-white px-4 py-3 font-semibold transition hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      {error ? <p className="mt-5 rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}

      {photos.length ? (
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <article key={photo.id} className="overflow-hidden rounded-lg border border-ink/10 bg-white shadow-sm">
              <div className="aspect-[4/3] bg-ink/5">
                <img src={photo.image_url} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-3 p-3">
                <p className="truncate text-sm text-ink/60">
                  {new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short"
                  }).format(new Date(photo.created_at))}
                </p>
                <button
                  type="button"
                  onClick={() => handleDelete(photo)}
                  disabled={deletingId === photo.id}
                  title="Delete photo"
                  className="grid size-10 shrink-0 place-items-center rounded-md bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="mt-16 rounded-lg border border-dashed border-ink/15 bg-white/70 p-10 text-center">
          <p className="text-xl font-bold text-ink">No photos yet</p>
          <p className="mt-2 text-ink/60">Shared uploads will appear here as guests add them.</p>
        </section>
      )}
    </main>
  );
}
