import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import { ApiError } from "@/lib/api";
import { getHadithDiscussion } from "@/lib/hadithDiscussions";
import styles from "../discussions.module.css";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let result: Awaited<ReturnType<typeof getHadithDiscussion>> | undefined;
  try {
    result = await getHadithDiscussion(slug);
  } catch (error) {
    if (error instanceof ApiError && [404, 403].includes(error.status ?? 0)) notFound();
  }
  const discussion = result?.data;
  return (
    <>
      <Header />
      <main className={styles.page} dir="rtl">
        <Link href="/hadith-discussions">المذاكرات الحديثية</Link>
        {discussion ? <article>
          <h1>{discussion.title}</h1>
          <p>{discussion.classification}</p>
          {/* HTML is validated and sanitized when stored in the shared CMS. */}
          <div className={styles.content} dangerouslySetInnerHTML={{ __html: discussion.content }} />
          <div className={styles.pager}>
            {discussion.pdf_url && <a href={discussion.pdf_url}>تنزيل PDF</a>}
            {discussion.word_url && <a href={discussion.word_url}>تنزيل Word</a>}
          </div>
        </article> : <p role="alert">تعذّر تحميل المذاكرة. حاول تحديث الصفحة.</p>}
      </main>
      <Footer />
    </>
  );
}
