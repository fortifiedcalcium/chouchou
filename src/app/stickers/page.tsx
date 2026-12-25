import type { Metadata } from "next";
import { StickerSheet } from "./sticker-sheet";

export const metadata: Metadata = { title: "My stickers" };

export default function Page() {
  return <main><StickerSheet /></main>;
}
