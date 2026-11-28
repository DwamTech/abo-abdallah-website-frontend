import { z } from "zod";
import { API_BASE_URL, ApiError } from "@/lib/api";

const card = z.object({
  id: z.number().int(),
  title: z.string(),
  slug: z.string(),
  classification: z.string(),
  published_at: z.string().nullable(),
});
const attachment = z.url({ protocol: /^https?$/ }).nullable();
const item = card.extend({ content: z.string(), pdf_url: attachment, word_url: attachment });
const page = z.object({
  data: z.array(card),
  classifications: z.array(z.string()),
  current_page: z.number(),
  last_page: z.number(),
});

async function request<T>(path: string, schema: z.ZodType<T>) {
  const response = await fetch(API_BASE_URL + path, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new ApiError("تعذّر تحميل المذاكرات الحديثية.", response.status);
  return schema.parse(await response.json());
}

export const listHadithDiscussions = (params: URLSearchParams) => request("/hadith-discussions?" + params, page);
export const getHadithDiscussion = (slug: string) => request("/hadith-discussions/" + encodeURIComponent(slug), z.object({ data: item }));
