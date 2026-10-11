"use client";

import { useSyncExternalStore } from "react";
import { LuMoon, LuSun } from "react-icons/lu";

// Dark is the default look. The choice lives on <html data-theme> (set before paint by the script in
// app/layout.tsx) and in localStorage, so it sticks across visits.

type Theme = "dark" | "light";
const COLORS: Record<Theme, string> = { dark: "#11130f", light: "#f7f8f2" };

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const current = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as Theme);

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    if (next === "light") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage blocked (private mode): the choice just won't be remembered.
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[next]);
    listeners.forEach((l) => l());
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      title={theme === "light" ? "Dark mode" : "Light mode"}
      className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-text"
    >
      {theme === "light" ? <LuMoon className="h-[18px] w-[18px]" /> : <LuSun className="h-[18px] w-[18px]" />}
    </button>
  );
}
