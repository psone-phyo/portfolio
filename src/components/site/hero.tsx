import Image from "next/image";
import type { Profile } from "@/db/schema";
import { BOARD, CLOCK, CONTACT } from "@/lib/site";
import { paragraphs } from "@/lib/text";
import { cn } from "@/lib/utils";
import { Clock } from "./clock";
import { Emphasis } from "./emphasis";
import { FlapBoard } from "./flap-board";
import { Key } from "./key";

/*
  The name on a departures board. Each row pairs four letters with one answer a
  recruiter needs first: what I do, where I am, what I'm looking for and when.
  Under it, the ways to act on that. All of it comes from the dashboard's
  profile, except the contact links (lib/site.ts).
*/
export function Hero({ profile }: { profile: Profile | null }) {
  const name = profile?.name || "Your name here";
  const next = paragraphs(profile?.bio).at(-1); // the last paragraph says what's next
  const photo = profile?.avatarUrl;

  return (
    <section data-flap-scope className="wrap pt-4 sm:pt-8">
      <h1 className="sr-only">{name}</h1>
      <div className={cn("hero-grid", photo && "has-photo")}>
        <FlapBoard text={name} aside={BOARD.nickname} className="hero-board" rowClassName="hero-row" />

        <div className={cn("hero-fact hero-fact-1 font-semibold leading-[1.18]", photo ? "text-[clamp(1.25rem,2vw,1.75rem)]" : "text-[clamp(1.25rem,2.75vw,2.5rem)]")}>
          <p className="text-balance">{profile?.headline || "Set up your profile from the dashboard."}</p>
        </div>
        <div className={cn("hero-fact hero-fact-2 font-semibold", photo ? "text-[clamp(1.25rem,2vw,1.75rem)]" : "text-[clamp(1.25rem,2.75vw,2.5rem)]")}>
          <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            {profile?.location}
            {profile?.location.includes(CLOCK.city) ? <Clock {...CLOCK} /> : null}
          </p>
        </div>
        <div className="hero-fact hero-fact-3 text-[clamp(1rem,1.45vw,1.25rem)] leading-normal text-muted">
          <p className="text-pretty">{next ? <Emphasis text={next} /> : null}</p>
        </div>

        {photo ? (
          <div className="hero-photo">
            <Image src={photo} alt={`Portrait of ${name}`} fill sizes="(min-width: 1024px) 20rem, 7.5rem" className="object-cover object-top" priority />
          </div>
        ) : null}

        <div id="hero-contact" className="hero-keys">
          {profile?.resumeUrl ? (
            <Key href={profile.resumeUrl} label="Resume" icon="resume" look="solid" flap={BOARD.resume} />
          ) : null}
          <Key href={`mailto:${CONTACT.email}`} label="Email" icon="mail" flap={BOARD.email} />
          <Key href={CONTACT.linkedin} label="LinkedIn" icon="linkedin" flap={BOARD.linkedin} />
          <Key href={CONTACT.github} label="GitHub" icon="github" flap={BOARD.github} />
        </div>
      </div>
    </section>
  );
}
