import { redirect } from "next/navigation";

// Legacy pizza detail route: items now live at /listings/[id]; the old
// pizza catalogue is gone, so send browsers to the marketplace browse page.
export default function LegacyPizzaDetailPage() {
  redirect("/listings");
}
