import { Suspense } from "react";
import SignUpForm from "@/components/auth/SignupForm";

// After signup the form routes to the role dashboard itself
// (see components/auth/SignupForm.tsx).

function SignupInner() {
  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-14 sm:px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-7 shadow-sm sm:p-9">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          Join BechaKena.com
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Buyers shop unique finds. Sellers list theirs after a quick approval.
        </p>

        {/* Client-side interactive signup form */}
        <SignUpForm />
      </div>
    </section>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-14 sm:px-6">
          <div className="h-64 w-full max-w-md animate-pulse rounded-[2rem] bg-muted" />
        </section>
      }
    >
      <SignupInner />
    </Suspense>
  );
}
