import type { Metadata } from "next";
import WeddingForm from "@/components/WeddingForm";

export const metadata: Metadata = {
  title: "Үйлену тойына шақыру жасау",
};

export default function ToiPage() {
  return <WeddingForm />;
}
