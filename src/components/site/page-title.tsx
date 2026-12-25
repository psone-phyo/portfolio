/** The h1 of every page except Home, where the board is the title. */
export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="sign pb-10 pt-12 text-[clamp(2.75rem,8.4vw,6.75rem)] sm:pb-14 sm:pt-20">{children}</h1>;
}
