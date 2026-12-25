import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/components/shell";
import { groups } from "@/lib/data";
import type { Lang } from "@/lib/i18n/lang";
import { findGroupIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
import { StickerSheet } from "../sticker-sheet";

type Props = { params: Promise<{ lang: string; group: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => groups.map((g) => ({ group: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, group } = await params;
  return pageMetadata(lang as Lang, `/stickers/${group}`, words[lang as Lang].groupStickers(findGroupIn(lang as Lang, group)?.name ?? ""));
}

export default async function Page({ params }: Props) {
  const { lang, group: slug } = await params;
  const group = findGroupIn(lang as Lang, slug);
  if (!group) notFound();
  return <main><StickerSheet key={slug} group={group} /></main>;
}
