import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { StickerSheet } from "./sticker-sheet";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/stickers", words[lang].myStickers, words[lang].previewStickers);
}

export default function Page(_: Props) {
  return <main><StickerSheet /></main>;
}
