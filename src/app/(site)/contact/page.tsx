import type { Metadata } from "next";
import { ContactArea } from "@/components/site/contact-area";
import { CopyEmail } from "@/components/site/copy-email";
import { Key } from "@/components/site/key";
import { PageTitle } from "@/components/site/page-title";
import { CONTACT } from "@/lib/site";
import { ContactForm } from "./form";

export const metadata: Metadata = {
  title: "Contact",
  description: `Email ${CONTACT.email}, or send a message from this page.`,
};

export default function ContactPage() {
  return (
    <div className="wrap pb-24 sm:pb-32">
      <PageTitle>Contact</PageTitle>
      <div className="timetable gap-y-16">
        <section aria-labelledby="direct" className="lg:pr-12">
          <h2 id="direct" className="text-xl font-semibold">Write to me directly</h2>
          <ContactArea startsVisible>
            <a
              href={`mailto:${CONTACT.email}`}
              className="mt-3 block w-fit text-[clamp(1.125rem,1.75vw,1.5rem)] text-accent-glow underline decoration-1 underline-offset-[0.25em] hover:decoration-2"
            >
              {CONTACT.email}
            </a>
            <div className="keys mt-6">
              <CopyEmail />
              <Key href={CONTACT.linkedin} label="LinkedIn" icon="linkedin" />
              <Key href={CONTACT.github} label="GitHub" icon="github" />
            </div>
          </ContactArea>
        </section>
        <section aria-labelledby="form">
          <h2 id="form" className="mb-6 text-xl font-semibold">Or send a message from here</h2>
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
