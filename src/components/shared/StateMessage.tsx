import type { ReactNode } from "react";

/**
 * What a part of the app says when it has nothing to show yet: it is loading, it is
 * empty, or it failed. The text fills the free height and sits in the middle, settles in
 * once, and can carry one button for the likeliest next step. A failure is announced at
 * once (an alert); the other two wait politely (a status).
 */
export function StateMessage({
  kind,
  children,
  action,
}: {
  kind: "loading" | "empty" | "error";
  children: ReactNode;
  /** The next step, for example a button that adds the first book. */
  action?: ReactNode;
}) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className="flex flex-1 animate-rise flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <p
        className={`font-serif italic text-balance ${kind === "error" ? "text-danger" : "text-muted"}`}
      >
        {children}
      </p>
      {action}
    </div>
  );
}
