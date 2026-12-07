import { notFound } from "next/navigation";

/**
 * Any address in a language that no page matches ends here, so it gets the app's own "not found" page
 * (inside the layout, in the person's language) instead of the browser's plain one.
 */
export default function CatchAllPage() {
  notFound();
}
