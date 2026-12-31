import { Suspense } from "react";
import type { Metadata } from "next";
import { SignUpForm } from "@/features/auth/sign-up-form";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<LoadingState rows={1} label="Loading sign-up form" />}>
      <SignUpForm />
    </Suspense>
  );
}
