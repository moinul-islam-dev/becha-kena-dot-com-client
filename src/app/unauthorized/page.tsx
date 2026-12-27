import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Access Denied",
  description: "You do not have permission to view this page.",
};

export default function UnauthorizedPage() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="h-8 w-8" />
      </span>
      <h1 className="mt-5 font-heading text-3xl font-extrabold sm:text-4xl">
        Access denied
      </h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        Your account role doesn&apos;t have permission to view this page.
        Accounts can only access their own dashboard area — buyers, sellers, and
        admins each have a dedicated workspace.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href="/dashboard"
          className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90"
        >
          Go to my dashboard
        </Link>
        <Link
          href="/"
          className="rounded-full bg-secondary px-6 py-3 font-bold transition hover:opacity-80"
        >
          Back to home
        </Link>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Signed in with the wrong account?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Sign in again
        </Link>
      </p>
    </section>
  );
}
