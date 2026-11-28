import Link from "next/link";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import { ApiError } from "@/lib/api";
import { listVideoSeries, videoSeriesPage } from "@/lib/scientificVideoSeries";
import styles from "@/app/hadith-discussions/discussions.module.css";

export const metadata = { title: "السلاسل المرئية" };

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = videoSeriesPage((await searchParams).page);
  let data: Awaited<ReturnType<typeof listVideoSeries>> | undefined;
  let unavailable = false;
  try {
    data = await listVideoSeries(page);
  } catch (error) {
    unavailable = error instanceof ApiError && [403, 404].includes(error.status ?? 0);
  }
  return <>
    <Header />
    <main className={styles.page} dir="rtl">
      <Link href="/videos">المرئيات واللقاءات العلمية</Link>
      <h1>السلاسل المرئية</h1>
      {data ? <>
        {data.data.length === 0 ? <p role="status">لا توجد سلاسل منشورة حاليًا.</p> :
          <div className={styles.grid}>{data.data.map(item => <Link key={item.id} href={"/videos/series/" + encodeURIComponent(item.slug)}><h2>{item.title}</h2></Link>)}</div>}
        <nav className={styles.pager} aria-label="صفحات السلاسل">
          {page > 1 && <Link href={"?page=" + (page - 1)}>السابق</Link>}
          {page < data.last_page && <Link href={"?page=" + (page + 1)}>التالي</Link>}
        </nav>
      </> : <p role={unavailable ? "status" : "alert"}>{unavailable ? "السلاسل المرئية غير متاحة حاليًا." : "تعذّر تحميل السلاسل. حاول تحديث الصفحة."}</p>}
    </main>
    <Footer />
  </>;
}
