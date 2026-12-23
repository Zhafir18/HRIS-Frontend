import { create } from "zustand";

// index.html applies the saved theme before the first paint; this store only
// follows it. It is not part of the session, so signing out keeps the choice.
const useThemeStore = create((set, get) => ({
  isDark: document.documentElement.classList.contains("dark"),

  toggleTheme: () => {
    const isDark = !get().isDark;
    const root = document.documentElement;
    // Without this, elements with a color transition lag behind the page.
    root.classList.add("theme-switching");
    root.classList.toggle("dark", isDark);
    window.getComputedStyle(document.body).getPropertyValue("color");
    setTimeout(() => root.classList.remove("theme-switching"), 1);
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Storage is blocked: the choice still applies until the page is closed.
    }
    set({ isDark });
  },
}));

export default useThemeStore;
