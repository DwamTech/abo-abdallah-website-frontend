import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import { ApiError } from "@/lib/api";
import { getIjazah } from "@/lib/ijazat";
import styles from "../../hadith-discussions/discussions.module.css";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let result: Awaited<ReturnType<typeof getIjazah>> | undefined;
  try {
    result = await getIjazah(slug);
  } catch (error) {
    if (error instanceof ApiError && [404, 403].includes(error.status ?? 0)) notFound();
  }
  const item = result?.data;

  return (
    <>
      <Header />
      <main className={styles.page} dir="rtl">
        <Link href="/ijazat">الإجازات</Link>
        {item ? <article>
          <h1>{item.title}</h1>
          {/* The shared CMS sanitizes published HTML. */}
          {item.content && <div className={styles.content} dangerouslySetInnerHTML={{ __html: item.content }} />}
          {item.pdf_url && <div className={styles.pager}>
            <a href={item.pdf_url} target="_blank" rel="noopener noreferrer">عرض PDF</a>
            <a href={item.pdf_url + "?download=1"}>تنزيل PDF</a>
          </div>}
          {item.video_url && <video className={styles.video} src={item.video_url} preload="metadata" controls playsInline aria-label={item.title} />}
        </article> : <p role="alert">تعذّر تحميل الإجازة. حاول تحديث الصفحة.</p>}
      </main>
      <Footer />
    </>
  );
}
