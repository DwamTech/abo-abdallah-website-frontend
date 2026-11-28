import type { Metadata } from "next";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import { PhotoCollection, photoPageNumber } from "@/components/gallery/PhotoCollection";

export const metadata: Metadata = { title: "معرض الصور" };

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ photoPage?: string | string[] }> }) {
  return (
    <>
      <Header />
      <main><PhotoCollection collection="gallery" page={photoPageNumber((await searchParams).photoPage)} /></main>
      <Footer />
    </>
  );
}
