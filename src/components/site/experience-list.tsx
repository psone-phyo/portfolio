import type { Experience } from "@/db/schema";
import { splitBullets } from "@/lib/text";
import { formatDate } from "@/lib/utils";
import { Emphasis } from "./emphasis";

/** Jobs, newest first. `maxBullets` keeps the home page short; About shows everything. */
export function ExperienceList({ items, maxBullets = Infinity }: { items: Experience[]; maxBullets?: number }) {
  return (
    <ol className="space-y-16 border-t border-border pt-7 sm:pt-9">
      {items.map((job) => {
        const { intro, bullets } = splitBullets(job.description);
        return (
          <li key={job.id} className="timetable">
            <div className="lg:pr-10">
              <h3 className="sign text-[clamp(1.375rem,2.2vw,1.75rem)] leading-[1.1]">{job.role}</h3>
              <p className="mt-3 text-lg">{job.company}</p>
              <p className="text-muted">
                {formatDate(job.startDate, false)} to{" "}
                {job.isCurrent || !job.endDate ? "now" : formatDate(job.endDate, false)}
              </p>
            </div>
            <div className="text-lg leading-relaxed text-muted">
              {intro.map((line) => (
                <p key={line} className="mb-4">
                  <Emphasis text={line} />
                </p>
              ))}
              {bullets.length > 0 && (
                <ul>
                  {bullets.slice(0, maxBullets).map((line) => (
                    <li key={line} className="border-t border-border py-4">
                      <Emphasis text={line} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
