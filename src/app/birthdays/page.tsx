import type { Metadata } from "next";
import { BirthdayCalendar } from "./birthday-calendar";

export const metadata: Metadata = { title: "Birthdays" };

export default function Page() {
  return <main><BirthdayCalendar /></main>;
}
