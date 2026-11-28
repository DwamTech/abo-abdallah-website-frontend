import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import SubjectIndexDetailsPage from "@/components/library/SubjectIndexDetailsPage/SubjectIndexDetailsPage";
import SubjectIndexDetailsUnavailable from "@/components/library/SubjectIndexDetailsPage/SubjectIndexDetailsUnavailable";
import { ApiError } from "@/lib/api";
import {
  getPublicSubjectIndex,
} from "@/lib/librarySubjectIndexesApi";
import type { LibraryIndexType } from "@/lib/librarySubjectIndexesContract";
import { cache } from "react";

type PageProps = {
  params: Promise<{ indexNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";
export const dynamicParams = true;
export const revalidate = 0;

const loadSubjectIndex = cache(async (pathValue: string, type: LibraryIndexType, exactNumber?: string) => {
  // Some Next.js render paths pass a raw parameter while others pass decoded text.
  // New links include the exact value separately so literal percent sequences stay intact.
  if (exactNumber && (exactNumber === pathValue || encodeURIComponent(exactNumber) === pathValue)) {
    return getPublicSubjectIndex(exactNumber, type);
  }

  let decoded = pathValue;
  try {
    decoded = decodeURIComponent(pathValue);
  } catch {
    // A decoded index number can contain a standalone percent sign.
  }

  const candidates = [...new Set([pathValue, decoded])]
    .map((number) => number.trim())
    .filter((number) => number.length > 0 && [...number].length <= 64);
  for (const number of candidates) {
    try {
      return await getPublicSubjectIndex(number, type);
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  }

  throw new ApiError("الفهرس المطلوب غير موجود.", 404);
});

function exactIndexNumber(value: string | string[] | undefined) {
  if (typeof value !== "string") return undefined;
  return value.trim() !== "" && [...value].length <= 64 ? value : undefined;
}

function parseType(value: string | string[] | undefined): LibraryIndexType | null {
  if (value === undefined) return "subject_index";
  return typeof value === "string" && (value === "subject_index" || value === "alpha_index") ? value : null;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { indexNumber } = await params;
  const query = await searchParams;
  const type = parseType(query.type);

  if (!type) return {};

  try {
    const entry = await loadSubjectIndex(indexNumber, type, exactIndexNumber(query.number));
    const indexLabel = type === "alpha_index" ? "الفهرس الألف بائي" : "الفهرس الموضوعي";
    return {
      title: `الفهرس رقم ${entry.number}`,
      description: `${entry.subject}، الرمز ${entry.code}، ضمن ${indexLabel} للمكتبة البكرية.`,
    };
  } catch {
    return {};
  }
}

export default async function SubjectIndexPage({ params, searchParams }: PageProps) {
  const { indexNumber } = await params;
  const query = await searchParams;
  const type = parseType(query.type);

  if (!type) notFound();

  try {
    const entry = await loadSubjectIndex(indexNumber, type, exactIndexNumber(query.number));
    return (
      <>
        <Header />
        <main>
          <SubjectIndexDetailsPage entry={entry} type={type} />
        </main>
        <Footer />
      </>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();

    return (
      <>
        <Header />
        <main>
          <SubjectIndexDetailsUnavailable />
        </main>
        <Footer />
      </>
    );
  }
}
