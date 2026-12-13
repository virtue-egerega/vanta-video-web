import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a password you haven't used here before."
      topLink={{ label: "Back to sign in", href: "/sign-in" }}
    >
      <Suspense fallback={<div className="h-64" />}>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function ResetPasswordContent({
  searchParams,
}: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;

  if (typeof token !== "string" || !token) {
    return (
      <p className="text-sm text-muted">
        This reset link is missing or incomplete.{" "}
        <Link href="/forgot-password" className="font-medium text-lime hover:underline">
          Request a new link
        </Link>
      </p>
    );
  }

  return <ResetPasswordForm token={token} />;
}
