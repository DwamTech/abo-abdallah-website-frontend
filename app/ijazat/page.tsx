import Link from "next/link";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import { ApiError } from "@/lib/api";
import { listIjazat } from "@/lib/ijazat";
import styles from "../hadith-discussions/discussions.module.css";

export const metadata = { title: "الإجازات" };

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const { page: rawPage } = await searchParams;
  const page = typeof rawPage === "string" && /^[1-9]\d{0,5}$/.test(rawPage) ? Number(rawPage) : 1;
  let result: Awaited<ReturnType<typeof listIjazat>> | undefined;
  let unavailable = false;
  try {
    result = await listIjazat(page);
  } catch (error) {
    unavailable = error instanceof ApiError && [404, 403].includes(error.status ?? 0);
  }

  return (
    <>
      <Header />
      <main className={styles.page} dir="rtl">
        <h1>الإجازات</h1>
        {result ? <>
          {result.data.length === 0 && <p role="status">لا توجد إجازات منشورة في هذه الصفحة.</p>}
          <div className={styles.grid}>
            {result.data.map(item => (
              <Link key={item.id} href={"/ijazat/" + encodeURIComponent(item.slug)}><h2>{item.title}</h2></Link>
            ))}
          </div>
          {(page > 1 || page < result.last_page) && <nav className={styles.pager} aria-label="صفحات الإجازات">
            {page > 1 && <Link href={"?page=" + (page - 1)}>السابق</Link>}
            {page < result.last_page && <Link href={"?page=" + (page + 1)}>التالي</Link>}
          </nav>}
        </> : <p role={unavailable ? "status" : "alert"}>{unavailable ? "قسم الإجازات غير متاح حاليًا." : "تعذّر تحميل الإجازات. حاول تحديث الصفحة."}</p>}
      </main>
      <Footer />
    </>
  );
}
