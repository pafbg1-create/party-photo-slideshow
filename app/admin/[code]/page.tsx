import { notFound } from "next/navigation";
import { AdminClient } from "@/components/AdminClient";
import { normalizeCode } from "@/lib/codes";
import { getAdminPhotos, getPartyByCode } from "@/lib/photos";

export const dynamic = "force-dynamic";

export default async function AdminPage({ params }: { params: { code: string } }) {
  const code = normalizeCode(params.code);
  const [{ data: party }, { data: photos }] = await Promise.all([
    getPartyByCode(code),
    getAdminPhotos(code)
  ]);

  if (!party) {
    notFound();
  }

  return <AdminClient party={party} initialPhotos={photos ?? []} />;
}
