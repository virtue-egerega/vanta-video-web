import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { ChangeEmailForm } from "./ChangeEmailForm";

export const metadata: Metadata = { title: "Change your email" };

export default function ChangeEmailPage({ searchParams }: PageProps<"/change-email">) {
  return (
    <AuthShell
      title="Change your email"
      subtitle="Typo in your address? Enter the right one and we'll send a new code there."
      topLink={{ label: "Back to sign in", href: "/sign-in" }}
    >
      <Suspense fallback={<div className="h-72" />}>
        <ChangeEmailContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function ChangeEmailContent({
  searchParams,
}: Pick<PageProps<"/change-email">, "searchParams">) {
  const { email } = await searchParams;
  return <ChangeEmailForm currentEmail={typeof email === "string" ? email : ""} />;
}
