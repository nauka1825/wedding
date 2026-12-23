import type { Metadata } from "next";
import AdminRSVPPage from "./rsvp/Adminrsvppage";

export const metadata: Metadata = {
  title: "Қонақтар тізімі · Админ",
  robots: { index: false, follow: false },
};

/** /admin?id=<wedding id> opens that wedding's guest list straight away,
 *  so the link can be bookmarked or sent to the couple. */
export default function Page({
  searchParams,
}: {
  searchParams: { id?: string | string[] };
}) {
  const id = typeof searchParams.id === "string" ? searchParams.id : "";
  return <AdminRSVPPage initialId={id} />;
}
