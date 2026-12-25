"use client";

import { StarButton } from "@/components/ui";
import { toggle, useSaved } from "@/lib/saved";

export function CollectButton({ id }: { id: string }) {
  const { stickers } = useSaved();
  return <StarButton on={stickers.includes(id)} yes="Collected" no="Collect sticker" onClick={() => toggle("stickers", id)} />;
}
