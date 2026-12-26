"use client";

import { useEffect, useState } from "react";
import type { PageContent } from "@/lib/page-rules";
import { patience } from "@/lib/waiting";
import { useLang, useWords } from "./lang";
import { PageView } from "./page-view";

/** What was posted for this page. The pages are made ahead of time, so this arrives a moment later, and shows nothing when there is nothing. */
export function PageExtra({ about, name }: { about: string; name: string }) {
  const lang = useLang();
  const t = useWords();
  const [content, setContent] = useState<PageContent | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/pages?about=${encodeURIComponent(about)}`, { signal: patience() }).then((r) => (r.ok ? r.json() : null)).then((c) => live && setContent(c), () => {});
    return () => { live = false; };
  }, [about]);
  return content && <PageView about={about} name={name} content={content} lang={lang} t={t} />;
}
