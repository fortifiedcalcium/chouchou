import Page, { generateMetadata as meta } from "@/app/[lang]/terms/page";
import { inEnglish } from "@/lib/i18n/lang";

export const generateMetadata = inEnglish(meta);
export default inEnglish(Page);
