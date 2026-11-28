import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import { ApiError } from "@/lib/api";
import { getVideoSeries, videoSeriesPage } from "@/lib/scientificVideoSeries";
import styles from "@/app/hadith-discussions/discussions.module.css";

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const page = videoSeriesPage((await searchParams).page);
  let data: Awaited<ReturnType<typeof getVideoSeries>> | undefined;
  try {
    data = await getVideoSeries(slug, page);
  } catch (error) {
    if (error instanceof ApiError && [403, 404].includes(error.status ?? 0)) notFound();
  }
  return <>
    <Header />
    <main className={styles.page} dir="rtl">
      <Link href="/videos/series">السلاسل المرئية</Link>
      {data ? <>
        <h1>{data.data.title}</h1>
        {data.videos.data.length ? <ol className={styles.grid}>{data.videos.data.map(video =>
          <li key={video.id}><Link href={"/videos/" + encodeURIComponent(video.slug)}>{video.title}</Link></li>,
        )}</ol> : <p role="status">لا توجد فيديوهات منشورة في السلسلة حاليًا.</p>}
        <nav className={styles.pager} aria-label="صفحات الفيديو">
          {page > 1 && <Link href={"?page=" + (page - 1)}>السابق</Link>}
          {page < data.videos.last_page && <Link href={"?page=" + (page + 1)}>التالي</Link>}
        </nav>
      </> : <p role="alert">تعذّر تحميل السلسلة. حاول تحديث الصفحة.</p>}
    </main>
    <Footer />
  </>;
}
