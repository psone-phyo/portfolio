import type { Metadata } from "next";
import { HireBand } from "@/components/site/hire-band";
import { Key } from "@/components/site/key";
import { PageTitle } from "@/components/site/page-title";
import { getProfile } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Resume",
  description: "Read or download my resume (PDF).",
};

export default async function ResumePage() {
  const profile = await getProfile();
  const url = profile?.resumeUrl;

  return (
    <>
      <div className="wrap">
        <PageTitle>Resume</PageTitle>
        {url ? (
          <>
            <Key href={url} label="Open the PDF" icon="resume" look="solid" />
            <iframe src={url} title="Resume preview" className="mt-8 hidden h-[85vh] w-full rounded-md bg-white md:block" />
          </>
        ) : (
          <p className="text-lg text-muted">
            My resume isn’t online right now. Email me and I’ll send it to you.
          </p>
        )}
      </div>
      <HireBand />
    </>
  );
}
