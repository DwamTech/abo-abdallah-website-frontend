import { z } from "zod";
import { API_BASE_URL, ApiError } from "@/lib/api";

const card = z.object({ id: z.number().int(), title: z.string(), slug: z.string() });
const attachment = z.url({ protocol: /^https?$/ }).nullable();
const item = card.extend({ content: z.string().nullable(), pdf_url: attachment, video_url: attachment });

async function request<T>(path: string, schema: z.ZodType<T>) {
  const response = await fetch(API_BASE_URL + path, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new ApiError("تعذّر تحميل الإجازات.", response.status);
  return schema.parse(await response.json());
}

export const listIjazat = (page: number) =>
  request("/ijazat?page=" + page, z.object({ data: z.array(card), last_page: z.number() }));
export const getIjazah = (slug: string) =>
  request("/ijazat/" + encodeURIComponent(slug), z.object({ data: item }));
