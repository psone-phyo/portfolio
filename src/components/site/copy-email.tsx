"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/site";
import { KeyFaces, keyClass, type KeyLook } from "./key";

/** Copies my address. Plenty of people read mail in a browser tab, where mailto: does nothing. */
export function CopyEmail({ look, className }: { look?: KeyLook; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
    } catch {
      return; // clipboard blocked: the address is right next to the button to copy by hand
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" onClick={copy} className={keyClass(look, className)}>
      <KeyFaces label={copied ? "Copied" : "Copy address"} icon={copied ? "check" : "copy"} />
      <span role="status" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
    </button>
  );
}
