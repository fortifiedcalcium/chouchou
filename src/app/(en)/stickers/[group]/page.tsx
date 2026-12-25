import Page, { generateMetadata as meta, generateStaticParams } from "@/app/[lang]/stickers/[group]/page";
import { inEnglish } from "@/lib/i18n/lang";

export const dynamicParams = false;
export { generateStaticParams };
export const generateMetadata = inEnglish(meta);
export default inEnglish(Page);
