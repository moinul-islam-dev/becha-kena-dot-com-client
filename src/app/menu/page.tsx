import { redirect } from "next/navigation";

// Legacy pizza-menu route: listings now live at /listings.
export default function LegacyMenuPage() {
  redirect("/listings");
}
