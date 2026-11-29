import type { Metadata } from "next";
import { ContactForm } from "./form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send me a message.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-3xl font-semibold">Contact</h1>
      <p className="mb-8 mt-2 text-muted">Have a question or an opportunity? Send me a message.</p>
      <ContactForm />
    </div>
  );
}
