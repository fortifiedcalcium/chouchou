import type { Metadata } from "next";
import { groups } from "@/lib/data";
import { FavoritePoll } from "./favorite-poll";

export const metadata: Metadata = { title: "Favorite poll" };

export default function Page() {
  return <main><FavoritePoll group={groups[0]} /></main>;
}
