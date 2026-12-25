import type { Metadata } from "next";
import { BiasPoll } from "./bias-poll";

export const metadata: Metadata = { title: "Bias poll" };

export default function Page() {
  return <main><BiasPoll /></main>;
}
