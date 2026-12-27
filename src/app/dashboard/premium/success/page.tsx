import { redirect } from "next/navigation";

// Legacy premium-success route: verification now lives at /payment/success
// (see app/payment/success). Kept as a redirect so in-flight Stripe returns
// and old links keep working.
export default async function LegacyPremiumSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const params = await searchParams;
  const sessionId =
    typeof params.session_id === "string" ? params.session_id : null;
  redirect(
    sessionId
      ? `/payment/success?session_id=${encodeURIComponent(sessionId)}`
      : "/payment/success",
  );
}
