import { Icon, Box, Typography } from "@jay-js/ui";
import { setTheme } from "@jay-js/system";

export function DarkModeToggle() {
  const iconTheme = Icon({
    icon: `ph-duotone ph-${document.documentElement.dataset.theme === "dark" ? "moon" : "sun"}`,
    className: "text-primary text-xl"
  });

  function handleThemeChange() {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    iconTheme.classList.remove(theme === "dark" ? "ph-sun" : "ph-moon");
    iconTheme.classList.add(theme === "dark" ? "ph-moon" : "ph-sun");
    setTheme(theme);
  }

  return Box({
    className: "flex flex-row items-center justify-center ml-2 sm:ml-3",
    children: [
      Typography({
        tag: "span",
        className: "bg-base-200 w-12 h-12 rounded-full flex items-center justify-center text-lg cursor-pointer hover:ring-1 ring-primary/40 ring-offset-1 ring-offset-base-100",
        children: iconTheme,
        onclick: handleThemeChange
      })
    ]
  });
}
