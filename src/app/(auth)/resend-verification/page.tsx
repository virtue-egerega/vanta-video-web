import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResendVerificationForm } from "./ResendVerificationForm";

export const metadata: Metadata = { title: "Resend verification" };

export default function ResendVerificationPage() {
  return (
    <AuthShell
      title="Resend verification"
      subtitle="Enter the email you signed up with and we'll send you a new 6-digit code."
      topLink={{ label: "Back to sign in", href: "/sign-in" }}
    >
      <ResendVerificationForm />
    </AuthShell>
  );
}
