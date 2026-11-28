import { z } from "zod";
import { API_BASE_URL, ApiError } from "@/lib/api";
import { scientificVideoCardSchema } from "@/lib/scientificVideosApi";

const series = z.object({ id: z.number().int(), slug: z.string(), title: z.string(), published_at: z.string().nullable() });
const list = z.object({ data: z.array(series), current_page: z.number(), last_page: z.number() });
const detail = z.object({ data: series, videos: z.object({ data: z.array(scientificVideoCardSchema), current_page: z.number(), last_page: z.number() }) });

async function request<T>(path: string, schema: z.ZodType<T>) {
  const response = await fetch(API_BASE_URL + "/scientific-videos/series" + path, { headers: { Accept: "application/json" }, cache: "no-store" });
  if (!response.ok) throw new ApiError("تعذّر تحميل السلاسل المرئية.", response.status);
  return schema.parse(await response.json());
}

export const listVideoSeries = (page: number) => request("?page=" + page, list);
export const getVideoSeries = (slug: string, page: number) => request("/" + encodeURIComponent(slug) + "?page=" + page, detail);
export const videoSeriesPage = (page?: string) => typeof page === "string" && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
