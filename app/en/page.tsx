import type { Metadata } from "next";
import HomePage from "../HomePage";

export const metadata: Metadata = {
  alternates: { canonical: "/en", languages: { pl: "/", en: "/en" } },
  title: "Unikat: get into your dream university abroad",
  description:
    "We help students from Poland get into universities in the US, Canada and Europe: university selection, essays, SAT/IELTS/Duolingo prep, scholarships. Book a free consultation.",
};

export default function HomeEn() {
  return <HomePage lang="en" />;
}
