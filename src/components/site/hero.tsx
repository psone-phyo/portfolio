import Image from "next/image";
import type { Profile } from "@/db/schema";
import { CONTACT } from "@/lib/site";
import { paragraphs } from "@/lib/text";
import { ContactArea } from "./contact-area";
import { Emphasis } from "./emphasis";
import { Key } from "./key";

/*
  An introduction in the order people ask: who is this, what do they do, where
  are they, how do I reach them, and what have they done so far. Nothing here
  moves or hides on its own. All of it comes from the dashboard's profile,
  except the contact links (lib/site.ts).
*/
export function Hero({ profile }: { profile: Profile | null }) {
  const name = profile?.name || "Your name here";
  const photo = profile?.avatarUrl;

  return (
    <section className="wrap pt-8 sm:pt-16 lg:pt-20">
      <div className="flex flex-col gap-6 sm:flex-row-reverse sm:items-end sm:justify-between sm:gap-10">
        {photo ? (
          <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-raised sm:size-40 lg:size-60">
            <Image src={photo} alt={`Portrait of ${name}`} fill sizes="(min-width: 1024px) 15rem, 10rem" className="object-cover object-top" priority />
          </div>
        ) : null}
        <h1 className="sign neon-text neon-start flex-1 text-[clamp(2.25rem,8.2vw,6.5rem)]">{name}</h1>
      </div>

      <div className="mt-5 timetable gap-y-10 sm:mt-8 lg:mt-12">
        <div className="lg:pr-16">
          <p className="text-balance text-[clamp(1.25rem,2.5vw,1.75rem)] font-semibold leading-tight">
            {profile?.headline || "Set up your profile from the dashboard."}
          </p>
          {profile?.location ? <p className="mt-2 text-lg text-muted">Based in {profile.location}</p> : null}
          <ContactArea startsVisible id="hero-contact" className="hero-keys mt-6 lg:mt-8">
            {profile?.resumeUrl ? <Key href={profile.resumeUrl} label="Resume" icon="resume" look="solid" /> : null}
            <Key href={`mailto:${CONTACT.email}`} label="Email" icon="mail" />
            <Key href={CONTACT.linkedin} label="LinkedIn" icon="linkedin" />
            <Key href={CONTACT.github} label="GitHub" icon="github" />
          </ContactArea>
        </div>
        <div className="max-w-[62ch] space-y-5 text-pretty text-lg leading-relaxed text-muted [&>:first-child]:text-foreground">
          {paragraphs(profile?.bio).map((p) => (
            <p key={p} className="whitespace-pre-line">
              <Emphasis text={p} />
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
