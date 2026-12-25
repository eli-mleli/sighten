"use client";

import { useEffect, useRef, useState } from "react";
import { SourceLink } from "./SourceLink";

declare global {
  interface Window {
    twttr?: { widgets?: { createTweet?: (id: string, el: HTMLElement, options: Record<string, unknown>) => Promise<HTMLElement | undefined> } };
  }
}

const SRC = "https://platform.twitter.com/widgets.js";

/** Loads X's official embed only when asked, so the page sets no third-party cookies by default. */
export function XPost({ url }: { url: string }) {
  const id = url.split("/").pop()!;
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "failed">("idle");

  useEffect(() => {
    if (state !== "loading") return;
    let live = true;
    const fail = () => live && setState("failed");
    const timer = window.setTimeout(fail, 10_000);

    const render = async () => {
      const create = window.twttr?.widgets?.createTweet;
      if (!create || !host.current) return fail();
      host.current.replaceChildren();
      const el = await create(id, host.current, { dnt: true, theme: "dark", conversation: "none", align: "left" }).catch(() => undefined);
      window.clearTimeout(timer);
      if (live) setState(el ? "ready" : "failed");
    };

    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (window.twttr?.widgets?.createTweet) void render();
    else {
      if (!script) {
        script = document.createElement("script");
        script.src = SRC;
        script.async = true;
        document.body.append(script);
      }
      script.addEventListener("load", render);
      script.addEventListener("error", fail);
    }
    return () => {
      live = false;
      window.clearTimeout(timer);
      script?.removeEventListener("load", render);
      script?.removeEventListener("error", fail);
    };
  }, [state, id]);

  return (
    <div className="mt-6">
      {(state === "idle" || state === "loading") && (
        <button type="button" disabled={state === "loading"} onClick={() => setState("loading")} className="h-10 rounded-[5px] border border-rule px-4 font-medium transition-colors hover:border-ink disabled:text-muted">
          {state === "loading" ? "Loading post" : "Load the post from X"}
        </button>
      )}
      {state === "idle" && <p className="mt-2 text-xs text-muted">Connects to X when you press it.</p>}
      {state === "failed" && <p className="text-muted">X did not return the post here. <SourceLink href={url} className="text-ink">Open it on X</SourceLink></p>}
      {/* X's frame is light-scheme; matching it keeps the frame see-through behind the rounded corners. */}
      <div ref={host} className={`[color-scheme:light] ${state === "ready" ? "[&_.twitter-tweet]:!my-0" : ""}`} />
    </div>
  );
}
