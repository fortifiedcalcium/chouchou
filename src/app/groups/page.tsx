import type { Metadata } from "next";
import { GroupPicker } from "./group-picker";

export const metadata: Metadata = { title: "Groups" };

export default function Groups() {
  return <main><GroupPicker /></main>;
}
