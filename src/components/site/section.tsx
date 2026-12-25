/** A titled block of the page, with either a short note or a link beside the title. */
export function Section({
  id,
  title,
  note,
  action,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="wrap section-grid mt-28 sm:mt-40">
      <h2 id={id} className="sign mb-6 text-[clamp(2.25rem,6vw,4.5rem)] [grid-area:title] sm:mb-12">
        {title}
      </h2>
      {note ? <p className="-mt-2 mb-6 text-lg text-muted [grid-area:note] sm:m-0 sm:[grid-area:side]">{note}</p> : null}
      <div className="[grid-area:body]">{children}</div>
      {action ? <div className="keys mt-6 [grid-area:action] sm:mb-12 sm:mt-0 sm:self-end sm:[grid-area:side]">{action}</div> : null}
    </section>
  );
}
