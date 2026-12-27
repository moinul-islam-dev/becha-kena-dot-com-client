import { Suspense } from "react";
import SignUpForm from "@/components/auth/SignupForm";
import { Logo } from "@/components/Logo";

// After signup the form routes to the role dashboard itself
// (see components/auth/SignupForm.tsx).

function SignupInner() {
  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-6 sm:px-6 sm:py-8">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-3 text-center">
          <h1 className="font-heading text-2xl font-extrabold">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Buyers shop unique finds. Sellers list theirs after a quick
            approval.
          </p>
        </div>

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
        <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-6 sm:px-6 sm:py-8">
          <div className="h-64 w-full max-w-md animate-pulse rounded-[2rem] bg-muted" />
        </section>
      }
    >
      <SignupInner />
    </Suspense>
  );
}
