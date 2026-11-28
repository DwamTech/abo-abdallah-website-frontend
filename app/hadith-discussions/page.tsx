import Link from "next/link";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import { ApiError } from "@/lib/api";
import { listHadithDiscussions } from "@/lib/hadithDiscussions";
import styles from "./discussions.module.css";

export const metadata = { title: "المذاكرات الحديثية" };

type Query = { classification?: string | string[]; page?: string | string[] };

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const input = await searchParams;
  const classification = typeof input.classification === "string" ? input.classification.slice(0, 180) : "";
  const page = typeof input.page === "string" && /^[1-9]\d{0,5}$/.test(input.page) ? Number(input.page) : 1;
  const query = (number: number) => new URLSearchParams({ ...(classification && { classification }), page: String(number) });
  let result: Awaited<ReturnType<typeof listHadithDiscussions>> | undefined;
  let unavailable = false;
  try {
    result = await listHadithDiscussions(query(page));
  } catch (error) {
    unavailable = error instanceof ApiError && [404, 403].includes(error.status ?? 0);
  }
  return (
    <>
      <Header />
      <main className={styles.page} dir="rtl">
        <h1>المذاكرات الحديثية</h1>
        {result ? <>
          <form className={styles.filters}>
            <label>التصنيف العلمي <select name="classification" defaultValue={classification}>
              <option value="">جميع التصنيفات</option>
              {result.classifications.map(value => <option key={value} value={value}>{value}</option>)}
            </select></label>
            <button type="submit">عرض</button>
          </form>
          {result.data.length === 0 && <p role="status">لا توجد مذاكرات منشورة مطابقة.</p>}
          <div className={styles.grid}>
            {result.data.map(item => (
              <Link key={item.id} href={"/hadith-discussions/" + encodeURIComponent(item.slug)}>
                <small>{item.classification}</small><h2>{item.title}</h2>
              </Link>
            ))}
          </div>
          <nav className={styles.pager} aria-label="صفحات المذاكرات">
            {page > 1 && <Link href={"?" + query(page - 1)}>السابق</Link>}
            {page < result.last_page && <Link href={"?" + query(page + 1)}>التالي</Link>}
          </nav>
        </> : <p role={unavailable ? "status" : "alert"}>{unavailable ? "قسم المذاكرات غير متاح حاليًا." : "تعذّر تحميل المذاكرات. حاول تحديث الصفحة."}</p>}
      </main>
      <Footer />
    </>
  );
}
