import { notFound } from "next/navigation";
import { UploadClient } from "@/components/UploadClient";
import { normalizeCode } from "@/lib/codes";
import { getPartyByCode } from "@/lib/photos";

export const dynamic = "force-dynamic";

export default async function UploadPage({ params }: { params: { code: string } }) {
  const code = normalizeCode(params.code);
  const { data: party } = await getPartyByCode(code);

  if (!party) {
    notFound();
  }

  return <UploadClient party={party} />;
}
