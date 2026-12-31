import { notFound } from "next/navigation";

/** Any other address: shows ../not-found.tsx, so visitors keep the menu and their language. */
export default function UnknownPage() {
  notFound();
}
