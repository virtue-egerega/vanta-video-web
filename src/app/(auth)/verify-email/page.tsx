import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { validateEmail } from "@/lib/auth/validation";
import { VerifyEmailForm } from "./VerifyEmailForm";

export const metadata: Metadata = { title: "Verify your email" };

export default function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  return (
    <AuthShell
      title="Check your email"
      subtitle="Enter the 6-digit code we sent you to finish setting up your account."
      topLink={{ label: "Back to sign in", href: "/sign-in" }}
      step={{ current: 2, total: 2 }}
    >
      <Suspense fallback={<div className="h-56" />}>
        <VerifyEmailContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function VerifyEmailContent({
  searchParams,
}: Pick<PageProps<"/verify-email">, "searchParams">) {
  const { email } = await searchParams;

  if (typeof email !== "string" || validateEmail(email)) {
    return (
      <p className="text-sm text-muted">
        We couldn&apos;t tell which email to verify.{" "}
        <Link href="/resend-verification" className="font-medium text-lime hover:underline">
          Send a new code
        </Link>
      </p>
    );
  }

  return <VerifyEmailForm email={email} />;
}
