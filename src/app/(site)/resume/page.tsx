import type { Metadata } from "next";
import { Download, ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getProfile } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Resume",
  description: "Download my resume (PDF).",
};

export default async function ResumePage() {
  const profile = await getProfile();
  const url = profile?.resumeUrl;

  return (
    <>
      <h1 className="text-3xl font-semibold">Resume</h1>
      {url ? (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap gap-3">
            <a href={url} download className={buttonVariants()}>
              <Download size={16} /> Download PDF
            </a>
            <a href={url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
              Open in new tab <ExternalLink size={14} />
            </a>
          </div>
          <iframe
            src={url}
            title="Resume preview"
            className="hidden h-[80vh] w-full rounded-lg border border-border bg-white md:block"
          />
        </div>
      ) : (
        <p className="mt-6 text-muted">The resume has not been uploaded yet.</p>
      )}
    </>
  );
}
