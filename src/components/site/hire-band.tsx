import { CONTACT } from "@/lib/site";
import { getProfile } from "@/lib/queries/public";
import { CopyEmail } from "./copy-email";
import { Key } from "./key";

/** Closes most pages: whoever read this far should not have to look for the next step. */
export async function HireBand() {
  const profile = await getProfile();
  return (
    <section aria-labelledby="hire" className="on-blue mt-20 sm:mt-28">
      <div className="wrap py-14 sm:py-20">
        <h2 id="hire" className="sign text-[clamp(2.25rem,6vw,4.5rem)]">
          Hiring? Email me.
        </h2>
        <a
          href={`mailto:${CONTACT.email}`}
          className="mt-6 block w-fit text-[clamp(1.25rem,2.9vw,2.125rem)] font-semibold underline decoration-2 underline-offset-[0.22em] hover:decoration-4 sm:mt-8"
        >
          {CONTACT.email}
        </a>
        <div className="keys mt-7">
          <CopyEmail look="ink" />
          <Key href={CONTACT.linkedin} label="LinkedIn" icon="linkedin" look="ink" />
          <Key href={CONTACT.github} label="GitHub" icon="github" look="ink" />
          {profile?.resumeUrl ? <Key href={profile.resumeUrl} label="Resume" icon="resume" look="ink" /> : null}
        </div>
      </div>
    </section>
  );
}
