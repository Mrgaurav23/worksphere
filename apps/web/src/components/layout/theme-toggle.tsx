"use client";

import { Moon, Sun } from "lucide-react";
import {
  useAppDispatch,
  useAppSelector,
} from "@/redux/hooks";
import { toggleTheme } from "@/redux/slices/uiSlice";

export default function ThemeToggle() {
  const dispatch = useAppDispatch();

  const theme = useAppSelector((state) => state.ui.theme);
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => dispatch(toggleTheme())}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      title={`Switch to ${isDark ? "light" : "dark"} theme`}
      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#1E293B] hover:text-[#F8FAFC]"
    >
      {isDark ? (
        <Sun size={20} strokeWidth={1.8} />
      ) : (
        <Moon size={20} strokeWidth={1.8} />
      )}
    </button>
  );
}
