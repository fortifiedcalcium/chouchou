"use client";

import { useOwner } from "@/lib/owner";
import { useAccount } from "@/lib/saved";
import { useWords } from "./lang";
import { ButtonLink, Icon } from "./ui";

/** Leads the owner and contributors from a group or member page to the same page in their workspace. All tools are there, none are here. */
export function EditButton({ about }: { about: string }) {
  const t = useWords();
  const contributor = useAccount().me?.team === "contributor";
  const owner = useOwner();
  if (!owner && !contributor) return null;
  return <div className="edit-bar"><ButtonLink href={`${owner ? "/admin" : "/team"}?page=${about}`}><Icon name="pencil" />{t.editPage}</ButtonLink></div>;
}
