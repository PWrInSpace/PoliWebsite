import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  /** Small text above the title. */
  label?: string;
  /** Introduction below the title. */
  children?: ReactNode;
}

/** The top of every subpage. It is low enough for the content below to show without scrolling. */
export function PageHeader({ title, label, children }: PageHeaderProps) {
  return (
    <header className="border-line-dark border-b bg-[radial-gradient(90%_120%_at_85%_0%,var(--glow)_0%,transparent_60%)] px-[max(5vw,16px)] pt-[calc(var(--nav-h)+clamp(32px,5vw,64px))] pb-[clamp(28px,4vw,48px)]">
      <div className="mx-auto max-w-[1240px]">
        {label === undefined ? null : (
          <p className="label-mono mb-3">{label}</p>
        )}
        <h1 className="heading-1">{title}</h1>
        {children === undefined ? null : (
          <div className="text-soft mt-5 max-w-[60ch] text-[17px]">
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
