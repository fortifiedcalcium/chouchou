import { Shell, siteMetadata, siteViewport } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";

// The real pages are in this folder. English uses them too, through (en), at addresses without /en.
type Props = { params: Promise<{ lang: string }>; children: React.ReactNode };

export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: "ko" }, { lang: "ja" }];
export const viewport = siteViewport;
export const generateMetadata = async ({ params }: Props) => siteMetadata((await params).lang as Lang);

export default async function Layout({ params, children }: Props) {
  return <Shell lang={(await params).lang as Lang}>{children}</Shell>;
}
