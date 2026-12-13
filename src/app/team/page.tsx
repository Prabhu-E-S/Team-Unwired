import type { Metadata } from "next";
import WorkshopPage from "@/components/workshop/WorkshopPage";
import TeamDirectory from "./TeamDirectory";

export const metadata: Metadata = {
  title: "Team | Team Unwired",
  description: "Meet the students and faculty behind Team Unwired at NIT Calicut.",
};

export default function TeamPage() {
  return (
    <WorkshopPage>
      <TeamDirectory />
    </WorkshopPage>
  );
}
