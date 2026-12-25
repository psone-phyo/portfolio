import { FlapBoard } from "./flap-board";
import { Key } from "./key";

export function NotFoundBoard() {
  return (
    <div className="wrap py-12 sm:py-16">
      <h1 className="sr-only">Page not found</h1>
      <FlapBoard text="Page not here" className="notfound-board" rowClassName="hero-row" />
      <p className="mt-8 text-lg text-muted">This address doesn’t lead anywhere. It may have moved, or have a typo.</p>
      <div className="keys mt-8">
        <Key href="/" label="Home" look="solid" trailingIcon="arrow" />
        <Key href="/projects" label="Projects" />
        <Key href="/about" label="About" />
      </div>
    </div>
  );
}
