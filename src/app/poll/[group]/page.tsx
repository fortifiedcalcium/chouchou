import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findGroup, groups } from "@/lib/data";
import { FavoritePoll } from "../favorite-poll";

type Props = { params: Promise<{ group: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => groups.map((g) => ({ group: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findGroup((await params).group)?.name} poll` };
}

export default async function Page({ params }: Props) {
  const group = findGroup((await params).group);
  if (!group) notFound();
  return <main><FavoritePoll key={group.slug} group={group} /></main>;
}
