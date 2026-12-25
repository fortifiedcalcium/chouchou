"use client";

import { useWords } from "@/components/lang";
import { StarButton } from "@/components/ui";
import { toggle, useSaved } from "@/lib/saved";

export function CollectButton({ id }: { id: string }) {
  const t = useWords();
  const { stickers } = useSaved();
  return <StarButton on={stickers.includes(id)} yes={t.collected} no={t.collectSticker} onClick={() => toggle("stickers", id)} />;
}
