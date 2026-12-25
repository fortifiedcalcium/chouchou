import type { Metadata } from "next";
import { PhotoManager } from "./photo-manager";

export const metadata: Metadata = { title: "Photos", robots: { index: false, follow: false } };

export default function Admin() {
  return <main><PhotoManager /></main>;
}
