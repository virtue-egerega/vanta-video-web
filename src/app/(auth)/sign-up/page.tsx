import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { SignUpForm } from "./SignUpForm";

export const metadata: Metadata = { title: "Create your account" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start making films from your stories in minutes."
      topLink={{ prompt: "Have an account?", label: "Sign in", href: "/sign-in" }}
      step={{ current: 1, total: 2 }}
    >
      <GoogleButton />
      <SignUpForm />
    </AuthShell>
  );
}
