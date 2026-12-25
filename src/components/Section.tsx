import type { ReactNode } from "react";

export function SectionHead({ title, text, action, id }: { title: string; text?: string; action?: ReactNode; id?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h2 id={id} className="heading text-[1.75rem] md:text-[2.25rem]">{title}</h2>
        {text && <p className="mt-3 max-w-xl text-base text-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHead({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <header className="shell flex flex-wrap items-end justify-between gap-8 pb-10 pt-14 md:pb-14 md:pt-20">
      <div>
        <h1 className="display text-[2.75rem] md:text-[4.25rem]">{title}</h1>
        <p className="mt-5 max-w-xl text-base text-muted md:text-lg">{text}</p>
      </div>
      {children}
    </header>
  );
}
