import Link from "next/link";
import { z } from "zod";
import { API_BASE_URL } from "@/lib/api";
import styles from "./PhotoCollection.module.css";

const photoPage = z.object({
  data: z.array(z.object({
    id: z.number().int(),
    url: z.url({ protocol: /^https?$/ }),
    description: z.string().nullable(),
  })),
  current_page: z.number().int().positive(),
  last_page: z.number().int().positive(),
});

export async function PhotoCollection({
  collection,
  page = 1,
}: {
  collection: "gallery" | "biography";
  page?: number;
}) {
  const biography = collection === "biography";
  const heading = biography ? "الذاكرة المصورة" : "معرض الصور";
  const location = biography ? "/about" : "/gallery";
  const query = new URLSearchParams({ collection, page: String(page), per_page: "12" });
  let data: z.infer<typeof photoPage> | undefined;
  let unavailable = false;
  try {
    const response = await fetch(API_BASE_URL + "/gallery-media?" + query, { cache: "no-store" });
    unavailable = response.status === 404 || response.status === 403;
    if (response.ok) data = photoPage.parse(await response.json());
  } catch {
    // The biography and other page content remain available on backend errors.
  }
  if (biography && unavailable) return null;

  const Heading = biography ? "h2" : "h1";
  return (
    <section className={styles.collection} dir="rtl" id="photo-memory" aria-labelledby="photo-heading">
      <Heading id="photo-heading">{heading}</Heading>
      {!data?.data.length && (
        <p role={data || unavailable ? "status" : "alert"}>
          {unavailable ? "معرض الصور غير متاح حاليًا."
            : data ? "لا توجد صور منشورة في هذه المجموعة حاليًا." : "تعذّر تحميل الصور. حاول تحديث الصفحة."}
        </p>
      )}
      <div className={styles.grid}>
        {data?.data.map(photo => (
          <figure key={photo.id}>
            {/* Backend stores the original photos independently of the frontend. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={photo.description ?? (biography ? "صورة من المسيرة العلمية" : "صورة من المعرض")} loading="lazy" />
            {photo.description && <figcaption>{photo.description}</figcaption>}
          </figure>
        ))}
      </div>
      {data && data.last_page > 1 && (
        <nav aria-label="صفحات الصور">
          {data.current_page > 1 && <Link href={location+"?photoPage="+(data.current_page-1)+"#photo-memory"}>السابق</Link>}
          {data.current_page < data.last_page && <Link href={location+"?photoPage="+(data.current_page+1)+"#photo-memory"}>التالي</Link>}
        </nav>
      )}
    </section>
  );
}

export function photoPageNumber(value: string | string[] | undefined) {
  return typeof value === "string" && /^[1-9]\d{0,3}$/.test(value) ? Number(value) : 1;
}
