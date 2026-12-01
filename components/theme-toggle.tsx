"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

type Theme = "dark" | "light";

/**
 * 深色 / 浅色切换。
 * 默认深色；用户选择会写入 localStorage，由 layout 中的内联脚本无闪屏恢复。
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;

    root.classList.add("theme-transition");
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("pumpkin-theme", next);
    } catch {
      // 隐私模式下 localStorage 可能不可用，忽略即可。
    }
    setTheme(next);

    window.setTimeout(() => root.classList.remove("theme-transition"), 320);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="icon-btn"
      aria-label={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
      title={theme === "dark" ? "浅色模式" : "深色模式"}
    >
      {mounted && theme === "light" ? (
        <SunIcon className="h-[17px] w-[17px]" />
      ) : (
        <MoonIcon className="h-[17px] w-[17px]" />
      )}
    </button>
  );
}
