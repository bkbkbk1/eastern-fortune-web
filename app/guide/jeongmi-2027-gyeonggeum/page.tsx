import type { Metadata } from "next";
import Ilgan2027Article from "@/app/components/Ilgan2027Article";
import {
  getIlganGuide,
  ilganArticleJsonLd,
  ilganMetadata,
} from "@/lib/ilgan-2027";

const guide = getIlganGuide("jeongmi-2027-gyeonggeum");

export const metadata: Metadata = ilganMetadata(guide);

export default function GyeonggeumPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ilganArticleJsonLd(guide)) }}
      />
      <Ilgan2027Article guide={guide} />
    </>
  );
}
