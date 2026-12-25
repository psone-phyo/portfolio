/** The h1 of every page except Home, where my name is the title. */
export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="sign neon-text pb-10 pt-12 text-[clamp(2.25rem,6vw,4.5rem)] sm:pb-12 sm:pt-16">{children}</h1>;
}
