"use client";

import { CheckCircle2, ImagePlus, Upload } from "lucide-react";
import Link from "next/link";
import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { getFileExtension, validateImage } from "@/lib/validators";
import { getSupabaseClient, PHOTO_BUCKET } from "@/lib/supabase";
import type { Party } from "@/lib/types";

export function UploadClient({ party }: { party: Party }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    setMessage(null);
    setError(null);
    setUploadProgress(null);

    previews.forEach((preview) => URL.revokeObjectURL(preview));

    if (!selectedFiles.length) {
      setFiles([]);
      setPreviews([]);
      return;
    }

    const invalidFile = selectedFiles.find((selectedFile) => validateImage(selectedFile));
    if (invalidFile) {
      setError(validateImage(invalidFile));
      setFiles([]);
      setPreviews([]);
      return;
    }

    setFiles(selectedFiles);
    setPreviews(selectedFiles.map((selectedFile) => URL.createObjectURL(selectedFile)));
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!files.length) {
      setError("Choose one or more photos before uploading.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setMessage(null);
    setUploadProgress(`Uploading 0 of ${files.length} photos...`);

    const supabase = getSupabaseClient();
    let uploadedCount = 0;
    let failedCount = 0;
    let firstError: string | null = null;

    for (const selectedFile of files) {
      const extension = getFileExtension(selectedFile);
      const storagePath = `${party.code}/${crypto.randomUUID()}.${extension}`;
      const uploadResult = await supabase.storage.from(PHOTO_BUCKET).upload(storagePath, selectedFile, {
        cacheControl: "3600",
        contentType: selectedFile.type,
        upsert: false
      });

      if (uploadResult.error) {
        failedCount += 1;
        firstError ??= uploadResult.error.message;
        setUploadProgress(`Uploaded ${uploadedCount} of ${files.length} photos...`);
        continue;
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
        failedCount += 1;
        firstError ??= insertResult.error.message;
        setUploadProgress(`Uploaded ${uploadedCount} of ${files.length} photos...`);
        continue;
      }

      uploadedCount += 1;
      setUploadProgress(`Uploaded ${uploadedCount} of ${files.length} photos...`);
    }

    previews.forEach((preview) => URL.revokeObjectURL(preview));
    setFiles([]);
    setPreviews([]);
    setMessage(
      uploadedCount === 1
        ? "1 photo uploaded successfully and is live on the slideshow."
        : `${uploadedCount} photos uploaded successfully and are live on the slideshow.`
    );
    setError(failedCount ? `${failedCount} photo${failedCount === 1 ? "" : "s"} failed to upload. ${firstError}` : null);
    setUploadProgress(null);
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
              {previews.length ? (
                <div className="grid w-full gap-3 sm:grid-cols-2">
                  {previews.slice(0, 4).map((preview, index) => (
                    <img
                      key={preview}
                      src={preview}
                      alt={`Selected upload preview ${index + 1}`}
                      className="mx-auto max-h-48 rounded-md object-contain"
                    />
                  ))}
                  {previews.length > 4 ? (
                    <span className="flex min-h-24 items-center justify-center rounded-md bg-ink/5 text-sm font-semibold text-ink/60">
                      +{previews.length - 4} more
                    </span>
                  ) : null}
                </div>
              ) : (
                <>
                  <ImagePlus className="size-12 text-mint" />
                  <span className="mt-4 text-lg font-bold text-ink">Choose party photos</span>
                  <span className="mt-1 text-sm text-ink/60">JPG, PNG, WebP, or GIF up to 10 MB</span>
                </>
              )}
            </label>
            <input
              ref={inputRef}
              id="photo"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleSelect}
              className="sr-only"
            />

            {uploadProgress ? <p className="text-sm font-semibold text-ink/60">{uploadProgress}</p> : null}
            {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
            {message ? (
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-mint">
                <CheckCircle2 className="size-4" />
                {message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isUploading || !files.length}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 font-semibold text-paper transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload className="size-4" />
              {isUploading ? "Uploading..." : files.length > 1 ? `Upload ${files.length} photos` : "Upload photo"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
