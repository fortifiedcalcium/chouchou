import type { Metadata } from "next";
import { NotFound } from "@/components/not-found";
import { Shell, siteMetadata } from "@/components/shell";

export const metadata: Metadata = { ...siteMetadata("en"), robots: { index: false } };

export default function GlobalNotFound() {
  return <Shell lang="guess"><NotFound /></Shell>;
}
