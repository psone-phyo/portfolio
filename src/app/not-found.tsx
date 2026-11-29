import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-sm text-accent">$ cd /missing</p>
      <h1 className="text-5xl font-semibold">404</h1>
      <p className="text-muted">That page does not exist.</p>
      <Link href="/" className={buttonVariants()}>
        Back home
      </Link>
    </main>
  );
}
