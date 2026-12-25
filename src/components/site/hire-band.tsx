import { CONTACT } from "@/lib/site";
import { ContactArea } from "./contact-area";
import { CopyEmail } from "./copy-email";
import { Key } from "./key";

/** Closes most pages: whoever read this far should not have to look for the next step. */
export function HireBand() {
  return (
    <section aria-labelledby="hire" className="wrap mb-10 mt-20 sm:mb-16 sm:mt-28">
      <div className="neon-panel neon-always px-5 py-12 sm:px-12 sm:py-16">
        <h2 id="hire" className="sign neon-text text-[clamp(2.25rem,6vw,4.5rem)]">
          Hiring? Email me.
        </h2>
        <ContactArea>
          <a
            href={`mailto:${CONTACT.email}`}
            className="mt-6 block w-fit text-[clamp(1.25rem,2.9vw,2.125rem)] font-semibold underline decoration-2 underline-offset-[0.22em] hover:decoration-4 sm:mt-8"
          >
            {CONTACT.email}
          </a>
          <div className="keys mt-7">
            <CopyEmail look="solid" />
            <Key href={CONTACT.linkedin} label="LinkedIn" icon="linkedin" />
            <Key href={CONTACT.github} label="GitHub" icon="github" />
          </div>
        </ContactArea>
      </div>
    </section>
  );
}
