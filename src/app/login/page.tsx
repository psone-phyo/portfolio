import { Suspense } from "react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { signInWithGitHub } from "./actions";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false }, // keep the login page out of search results
};

const MESSAGES: Record<string, string> = {
  forbidden: "That GitHub account is not allowed to access the dashboard.",
  oauth: "Sign-in failed. Please try again.",
};

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <Card className="w-full max-w-sm text-center">
        <p className="font-mono text-sm text-accent">$ sudo login</p>
        <h1 className="mt-2 text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Owner access only.</p>

        {/* searchParams is request data, so it must sit behind Suspense */}
        <Suspense>
          <LoginError searchParams={props.searchParams} />
        </Suspense>

        <form action={signInWithGitHub} className="mt-6">
          <Button type="submit" className="w-full">
            Continue with GitHub
          </Button>
        </form>
      </Card>
    </main>
  );
}

async function LoginError({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  const message = typeof error === "string" ? MESSAGES[error] : undefined;
  if (!message) return null;
  return (
    <p role="alert" className="mt-4 rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
      {message}
    </p>
  );
}
