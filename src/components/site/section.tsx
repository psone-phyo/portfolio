/** A titled block of the page, with an optional link beside the title. */
export function Section({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="wrap section-grid mt-20 sm:mt-28">
      <h2 id={id} className="sign mb-5 text-[clamp(1.875rem,4vw,3rem)] [grid-area:title] sm:mb-8">
        {title}
      </h2>
      <div className="[grid-area:body]">{children}</div>
      {action ? <div className="keys mt-6 [grid-area:action] sm:mb-8 sm:mt-0 sm:self-end sm:[grid-area:side]">{action}</div> : null}
    </section>
  );
}
