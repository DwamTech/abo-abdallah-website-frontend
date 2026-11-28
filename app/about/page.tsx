import type { Metadata } from "next";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import SectionDivider from "@/components/layout/SectionDivider/SectionDivider";
import AboutPageContent from "@/components/about/AboutPageContent/AboutPageContent";

import { PhotoCollection, photoPageNumber } from "@/components/gallery/PhotoCollection";

export const metadata: Metadata = {
  title: "المسيرة العلمية",
  description:
    "التعريف بفضيلة الأستاذ الدكتور أبو عبد الله يحيى بن عبد الله البكري الشهري ومسيرته العلمية والأكاديمية.",
};

export default async function AboutPage({ searchParams }: { searchParams: Promise<{ photoPage?: string | string[] }> }) {
  return (
    <>
      <Header />
      <main>
        <AboutPageContent />
        <PhotoCollection collection="biography" page={photoPageNumber((await searchParams).photoPage)} />
        <SectionDivider variant="manuscript" />
      </main>
      <Footer />
    </>
  );
}
