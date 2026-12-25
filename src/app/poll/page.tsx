import type { Metadata } from "next";
import { BiasPoll } from "./bias-poll";

export const metadata: Metadata = { title: "Favorite poll" };

export default function Page() {
  return <main><BiasPoll /></main>;
}
