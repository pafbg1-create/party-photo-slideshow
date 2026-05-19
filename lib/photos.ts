import { getSupabaseClient, PHOTO_BUCKET } from "@/lib/supabase";
import type { Photo } from "@/lib/types";

export async function getPartyByCode(code: string) {
  const supabase = getSupabaseClient();
  return supabase.from("parties").select("*").eq("code", code).single();
}

export async function getApprovedPhotos(code: string) {
  const supabase = getSupabaseClient();
  return supabase
    .from("photos")
    .select("*, parties!inner(code)")
    .eq("parties.code", code)
    .eq("approved", true)
    .order("created_at", { ascending: true })
    .returns<Array<Photo & { parties: { code: string } }>>();
}

export async function getAdminPhotos(code: string) {
  const supabase = getSupabaseClient();
  return supabase
    .from("photos")
    .select("*, parties!inner(code)")
    .eq("parties.code", code)
    .order("created_at", { ascending: false })
    .returns<Array<Photo & { parties: { code: string } }>>();
}

export async function removePhoto(photo: Photo) {
  const supabase = getSupabaseClient();
  const storageResult = await supabase.storage.from(PHOTO_BUCKET).remove([photo.storage_path]);

  if (storageResult.error) {
    return storageResult;
  }

  return supabase.from("photos").delete().eq("id", photo.id);
}
