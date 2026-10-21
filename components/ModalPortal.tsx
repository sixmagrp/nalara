"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};
const getSnapshot = () => document.body;
const getServerSnapshot = () => null;

/** Render modal layers outside scroll containers so fixed backdrops cover the viewport. */
export default function ModalPortal({ children }: { children: ReactNode }) {
  const target = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return target ? createPortal(children, target) : null;
}
