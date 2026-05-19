import { SlideshowClient } from "@/components/SlideshowClient";
import { normalizeCode } from "@/lib/codes";
import { getApprovedPhotos, getPartyByCode } from "@/lib/photos";

export const dynamic = "force-dynamic";

export default async function SlideshowPage({ params }: { params?: { code?: string } }) {
  const rawCode = params?.code;

  if (!rawCode) {
    return (
      <SlideshowClient
        party={null}
        initialPhotos={[]}
        eventCode=""
        errorMessage="Missing slideshow code. Check the URL and try again."
      />
    );
  }

  const code = normalizeCode(rawCode);

  try {
    const { data: party, error: partyError } = await getPartyByCode(code);

    if (partyError || !party) {
      console.error("Unable to load slideshow party:", { code, error: partyError });
      return (
        <SlideshowClient
          party={null}
          initialPhotos={[]}
          eventCode={code}
          errorMessage="We could not find a party for this slideshow code."
        />
      );
    }

    const { data: photos, error: photosError } = await getApprovedPhotos(code);

    if (photosError) {
      console.error("Unable to load slideshow photos:", { code, error: photosError });
      return (
        <SlideshowClient
          party={party}
          initialPhotos={[]}
          eventCode={code}
          errorMessage="The party loaded, but photos could not be loaded right now."
        />
      );
    }

    return <SlideshowClient party={party} initialPhotos={photos ?? []} eventCode={code} />;
  } catch (error) {
    console.error("Slideshow route failed:", { code, error });
    return (
      <SlideshowClient
        party={null}
        initialPhotos={[]}
        eventCode={code}
        errorMessage="The slideshow could not load. Check Supabase configuration and try again."
      />
    );
  }
}
