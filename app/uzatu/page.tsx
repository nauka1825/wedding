import type { Metadata } from "next";
import WeddingForm from "@/components/WeddingForm";

export const metadata: Metadata = {
  title: "Қыз ұзату шақыруын жасау",
};

export default function UzatuPage() {
  return <WeddingForm kind="uzatu" />;
}
