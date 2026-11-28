import { API_BASE_URL } from "@/lib/api";

export async function GET() {
  let available = false;
  try {
    const response = await fetch(API_BASE_URL + "/support/settings", {
      headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(4000),
    });
    if (response.ok) available = (await response.json())?.module_hadith_discussions_enabled === true;
  } catch {
    // Keep the optional navigation entry hidden when availability cannot be determined.
  }
  return Response.json({ available }, { headers: { "Cache-Control": "no-store" } });
}
