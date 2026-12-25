import { Key } from "./key";
import { PageTitle } from "./page-title";

export function NotFoundMessage() {
  return (
    <div className="wrap pb-16">
      <PageTitle>Page not found</PageTitle>
      <p className="text-lg text-muted">This address doesn’t lead anywhere. It may have moved, or have a typo.</p>
      <div className="keys mt-8">
        <Key href="/" label="Home" look="solid" trailingIcon="arrow" />
        <Key href="/projects" label="Projects" />
        <Key href="/about" label="About" />
      </div>
    </div>
  );
}
