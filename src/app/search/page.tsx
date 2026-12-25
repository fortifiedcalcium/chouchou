import type { Metadata } from "next";
import { Search } from "./search";

export const metadata: Metadata = { title: "Search" };

export default function Page() {
  return <main><Search /></main>;
}
