import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";
import { Logo } from "@/components/Logo";

// The form itself resolves the post-login destination from ?callbackUrl=
// (see components/auth/LoginForm.tsx); unauthenticated bounces from
// src/proxy.ts set that parameter.

function LoginInner() {
  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-6 sm:px-6 sm:py-8">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-3 text-center">
          <h1 className="font-heading text-2xl font-extrabold">
            Sign in to BechaKena.com
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Buy unique finds, or manage your shop.
          </p>
        </div>

        {/* Client-side interactive login form */}
        <LoginForm />
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-6 sm:px-6 sm:py-8">
          <div className="h-64 w-full max-w-md animate-pulse rounded-[2rem] bg-muted" />
        </section>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
