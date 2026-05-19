"use client";

import { CheckCircle2, ImagePlus, Upload } from "lucide-react";
import Link from "next/link";
import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { getFileExtension, validateImage } from "@/lib/validators";
import { getSupabaseClient, PHOTO_BUCKET } from "@/lib/supabase";
import type { Party } from "@/lib/types";

export function UploadClient({ party }: { party: Party }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    setMessage(null);
    setError(null);

    if (!nextFile) {
      setFile(null);
      setPreview(null);
      return;
    }

    const validationError = validateImage(nextFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      setPreview(null);
      return;
    }

    setFile(nextFile);
    setPreview(URL.createObjectURL(nextFile));
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setError("Choose a photo before uploading.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setMessage(null);

    const supabase = getSupabaseClient();
    const extension = getFileExtension(file);
    const storagePath = `${party.code}/${crypto.randomUUID()}.${extension}`;
    const uploadResult = await supabase.storage.from(PHOTO_BUCKET).upload(storagePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false
    });

    if (uploadResult.error) {
      setError(uploadResult.error.message);
      setIsUploading(false);
      return;
    }

    const imageUrl = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(storagePath).data.publicUrl;
    const insertResult = await supabase.from("photos").insert({
      party_id: party.id,
      storage_path: storagePath,
      image_url: imageUrl,
      approved: true
    });

    if (insertResult.error) {
      await supabase.storage.from(PHOTO_BUCKET).remove([storagePath]);
      setError(insertResult.error.message);
      setIsUploading(false);
      return;
    }

    setFile(null);
    setPreview(null);
    setMessage("Your photo is live on the slideshow.");
    setIsUploading(false);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-5 py-8">
      <Link href="/" className="text-sm font-semibold text-ink/60 transition hover:text-ink">
        Party Photo Slideshow
      </Link>

      <section className="flex flex-1 items-center py-10">
        <div className="w-full rounded-lg border border-ink/10 bg-white p-5 shadow-soft sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-wide text-coral">{party.code}</p>
          <h1 className="mt-2 text-4xl font-black tracking-normal text-ink sm:text-5xl">
            Add a photo to {party.name}
          </h1>

          <form onSubmit={handleUpload} className="mt-7 space-y-5">
            <label
              htmlFor="photo"
              className="flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-ink/15 bg-paper p-5 text-center transition hover:border-mint hover:bg-mint/5"
            >
              {preview ? (
                <img
                  src={preview}
                  alt="Selected upload preview"
                  className="max-h-80 rounded-md object-contain"
                />
              ) : (
                <>
                  <ImagePlus className="size-12 text-mint" />
                  <span className="mt-4 text-lg font-bold text-ink">Choose a party photo</span>
                  <span className="mt-1 text-sm text-ink/60">JPG, PNG, WebP, or GIF up to 10 MB</span>
                </>
              )}
            </label>
            <input
              ref={inputRef}
              id="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleSelect}
              className="sr-only"
            />

            {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
            {message ? (
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-mint">
                <CheckCircle2 className="size-4" />
                {message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isUploading || !file}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 font-semibold text-paper transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload className="size-4" />
              {isUploading ? "Uploading..." : "Upload photo"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
