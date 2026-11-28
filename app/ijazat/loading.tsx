import styles from "../hadith-discussions/discussions.module.css";

export default function Loading() {
  return <div className={styles.page} dir="rtl" role="status">جارٍ تحميل الإجازات…</div>;
}
