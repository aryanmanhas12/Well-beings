"use client";

import { ReactNode, createContext, useCallback, useContext, useState } from "react";
import { useBackStep } from "@/hooks/useBackStep";
import type { Lang } from "@/lib/i18n";
import type { HelplineRegion } from "@/lib/types";
import { ListenerDialog } from "./lazyParts";

/**
 * "Sit with me", available from anywhere in the app.
 *
 * A context rather than a prop threaded through the app shell, so any screen
 * can open it without every screen in between changing shape. The
 * conversation lives in memory only: close it and it is gone, which is what
 * the first line in it promises.
 *
 * The dialog is a file of its own (components/lazyParts.tsx). Its replies in
 * three languages, and the patterns that pick them, would otherwise be read
 * by every phone before the first screen answers a tap.
 */
const Ctx = createContext<() => void>(() => {});

export function useOpenListener() {
  return useContext(Ctx);
}

export function ListenerProvider({
  lang,
  region,
  minute,
  children,
}: {
  lang: Lang;
  region: HelplineRegion;
  /** Whether it may offer One minute today. */
  minute: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const openIt = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  /* Here and not in the dialog, so that Back also closes it while its file
     is still on the way. */
  useBackStep(open, close);
  return (
    <Ctx.Provider value={openIt}>
      {children}
      {open && <ListenerDialog lang={lang} region={region} minute={minute} onClose={close} />}
    </Ctx.Provider>
  );
}
