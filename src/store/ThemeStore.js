import { create } from "zustand";
import { isEvening } from "../components/layouts/daySky";

const root = document.documentElement;

const savedIsDark = () => {
  try {
    return localStorage.getItem("theme") === "dark";
  } catch {
    return false;
  }
};

const applyTheme = (isDark) => {
  if (root.classList.contains("dark") === isDark) return;
  // Without this, elements with a color transition lag behind the page.
  root.classList.add("theme-switching");
  root.classList.toggle("dark", isDark);
  window.getComputedStyle(document.body).getPropertyValue("color");
  setTimeout(() => root.classList.remove("theme-switching"), 1);
};

// index.html applies the theme before the first paint; this store follows it.
// It is not part of the session, so signing out keeps the choice.
const useThemeStore = create((set, get) => ({
  isDark: root.classList.contains("dark"),
  choice: savedIsDark(), // what the user picked, used everywhere in the app
  isOverridden: false, // the user pressed the toggle on a sign-in page

  toggleTheme: () => {
    const isDark = !get().isDark;
    applyTheme(isDark);
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Storage is blocked: the choice still applies until the page is closed.
    }
    set({ isDark, choice: isDark, isOverridden: true });
  },

  // Sign-in pages are dark in the evening, whatever theme the app uses.
  showSignInTheme: () => {
    const { choice, isOverridden } = get();
    const isDark = choice || (isEvening(new Date()) && !isOverridden);
    applyTheme(isDark);
    set({ isDark });
  },

  showAppTheme: () => {
    const { choice } = get();
    applyTheme(choice);
    set({ isDark: choice, isOverridden: false });
  },
}));

export default useThemeStore;
