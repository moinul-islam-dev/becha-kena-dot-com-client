"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type React from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import {
  getCurrentUser,
  signIn,
  signInSocial,
} from "@/lib/actions/auth-actions";

import { dashboardPathForRole } from "@/lib/api";
import { refreshSession } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenClient";

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get("blocked") === "1"
      ? "Your account has been blocked. Please contact support."
      : "",
  );

  // Social Authentication
  const handleSocialAuth = async (provider: "google" | "github") => {
    setIsLoading(true);
    setError("");

    try {
      const url = await signInSocial(provider);
      window.location.assign(url);
    } catch (err) {
      const message = `Authentication error: ${
        err instanceof Error ? err.message : "Unknown error"
      }`;

      setError(message);
      toast.error("Login failed.");
      setIsLoading(false);
    }
  };

  // Email Authentication
  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const res = await signIn({ email, password });

      if (!res?.user) {
        setError("Invalid email or password.");
        toast.error("Invalid email or password.");
        return;
      }

      // The sign-in went through a Server Action, so the client session
      // atom never saw it — refetch DB-fresh before navigating, otherwise
      // the Navbar keeps showing the pre-login (signed-out) state.
      await refreshSession();

      // Do not navigate until a Bearer token can actually be minted for the
      // new session; otherwise the dashboard fires unauthenticated requests
      // ("Missing Bearer token") until some later reload happens to sync.
      const token = await getTokenFromClient();
      if (!token) {
        setError(
          "Signed in, but your session is still syncing. Please try again.",
        );
        toast.error("Session is still syncing. Please try again.");
        return;
      }

      toast.success("Logged in successfully.");

      const current = await getCurrentUser().catch(() => null);
      const explicitCallback = searchParams.get("callbackUrl");
      const target = explicitCallback || dashboardPathForRole(current?.role);

      router.replace(target);
      router.refresh();
    } catch (err) {
      const message = `Authentication error: ${
        err instanceof Error ? err.message : "Unknown error"
      }`;

      setError(message);
      toast.error("Login failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-5 w-full">
      {/* Heading, logo and card chrome are provided by the login page. */}
      <form onSubmit={handleEmailAuth} className="space-y-3">
        {/* Email */}
        <div className="space-y-1.5">
          <Label
            htmlFor="email"
            className="text-xs font-medium text-foreground"
          >
            Email
          </Label>

          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label
            htmlFor="password"
            className="text-xs font-medium text-foreground"
          >
            Password
          </Label>

          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />

          {/* Forgot Password - UI Only */}
          <div className="flex justify-end pt-1">
            <span className="cursor-pointer text-xs font-medium text-primary transition-colors duration-200 hover:text-primary/70 hover:underline">
              Forgot Password?
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="h-10 w-full rounded-md text-sm font-medium"
        >
          {isLoading ? "Please wait..." : "Login"}
        </Button>
      </form>

      {/* Divider */}
      <div className="my-4 flex items-center gap-3">
        <Separator className="flex-1" />

        <span className="text-xs text-muted-foreground">OR</span>

        <Separator className="flex-1" />
      </div>

      {/* Social Buttons */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={() => handleSocialAuth("google")}
          className="h-10 gap-2 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
        >
          <FcGoogle className="h-4 w-4 shrink-0" />
          Continue with Google
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={() => handleSocialAuth("github")}
          className="h-10 gap-2 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
        >
          <FaGithub className="h-4 w-4 shrink-0" />
          Continue with GitHub
        </Button>
      </div>

      {/* Sign Up Link */}
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-xs font-medium text-primary hover:underline"
        >
          Sign up
        </Link>
      </p>

      {/* Back to Home */}
      <Link
        href="/"
        className="mt-4 block text-center text-xs text-muted-foreground hover:text-foreground"
      >
        ← Back to Home
      </Link>
    </div>
  );
};

export default LoginForm;
