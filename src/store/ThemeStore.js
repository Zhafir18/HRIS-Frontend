import { create } from "zustand";

// index.html applies the saved theme before the first paint; this store only
// follows it. It is not part of the session, so signing out keeps the choice.
const useThemeStore = create((set, get) => ({
  isDark: document.documentElement.classList.contains("dark"),

  toggleTheme: () => {
    const isDark = !get().isDark;
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Storage is blocked: the choice still applies until the page is closed.
    }
    set({ isDark });
  },
}));

export default useThemeStore;
