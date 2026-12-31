import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInForm } from "@/features/auth/sign-in-form";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage() {
  return (
    <Suspense fallback={<LoadingState rows={1} label="Loading sign-in form" />}>
      <SignInForm />
    </Suspense>
  );
}
