import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { FormMessage } from "@/components/auth/fields";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to keep working on your films."
      topLink={{ prompt: "New to Vanta?", label: "Create an account", href: "/sign-up" }}
    >
      <Suspense>
        <ResetNotice searchParams={searchParams} />
      </Suspense>
      <GoogleButton />
      <SignInForm />
    </AuthShell>
  );
}

async function ResetNotice({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { reset } = await searchParams;
  if (reset !== "success") return null;
  return (
    <div className="mb-6">
      <FormMessage success="Your password has been reset. Sign in with your new password." />
    </div>
  );
}
