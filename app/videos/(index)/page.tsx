import Link from "next/link";
import type { Metadata } from "next";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import SectionDivider from "@/components/layout/SectionDivider/SectionDivider";
import VideoIndexContent from "@/components/video/VideoIndexContent/VideoIndexContent";
export const metadata: Metadata = { title: "المرئيات واللقاءات العلمية" };
export default function VideosPage() {
  return (
    <>
      <Header />
      <main>
        <VideoIndexContent />
        <nav aria-label="السلاسل المرئية" style={{ width: "min(1100px, calc(100% - 32px))", margin: "24px auto" }}>
          <Link href="/videos/series">تصفّح السلاسل المرئية</Link>
        </nav>
        <SectionDivider variant="manuscript" />
      </main>
      <Footer />
    </>
  );
}
