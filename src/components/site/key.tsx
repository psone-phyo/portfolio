import Link from "next/link";
import type { IconName } from "@/lib/pixels";
import { cn } from "@/lib/utils";
import { PixelIcon } from "./pixel-icon";

/** solid = the main action, plain = everything else, ink = on a blue background. */
export type KeyLook = "solid" | "plain" | "ink";

export function keyClass(look: KeyLook = "plain", className?: string) {
  return cn("key", `key-${look}`, className);
}

type FaceProps = { label: string; icon?: IconName; trailingIcon?: IconName };

/**
 * What is printed on a key. The first face is the real content. The other three
 * are the halves that fold over on hover (CSS in globals.css); their label is
 * drawn by CSS from `data-label`, so the text exists only once in the HTML.
 */
export function KeyFaces({ label, icon, trailingIcon }: FaceProps) {
  const copy = (half: string) => (
    <span aria-hidden="true" className={cn("key-face key-copy", half)}>
      {icon ? <PixelIcon name={icon} /> : null}
      <span className="key-label" data-label={label} />
      {trailingIcon ? <PixelIcon name={trailingIcon} /> : null}
    </span>
  );
  return (
    <>
      <span className="key-face">
        {icon ? <PixelIcon name={icon} /> : null}
        {label}
        {trailingIcon ? <PixelIcon name={trailingIcon} /> : null}
      </span>
      {copy("key-back-top")}
      {copy("key-front-top")}
      {copy("key-back-bottom")}
    </>
  );
}

/** A link that looks like a key. Web links open a new tab; page and mailto: links don't. */
export function Key({
  href,
  look,
  flap,
  className,
  ...face
}: FaceProps & {
  href: string;
  look?: KeyLook;
  /** Message for the hero's flap board while this key is hovered or focused. */
  flap?: string;
  className?: string;
}) {
  const props = { className: keyClass(look, className), "data-flap": flap };
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        <KeyFaces {...face} />
      </Link>
    );
  }
  return (
    <a href={href} {...props} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      <KeyFaces {...face} />
    </a>
  );
}
