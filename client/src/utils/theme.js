const defaultTheme = {
  theme: "dark",
  themeColor: "#14b8a6"
};

export const applyClientTheme = (settings = defaultTheme) => {
  const theme = settings?.theme || defaultTheme.theme;
  const themeColor = settings?.themeColor || defaultTheme.themeColor;
  const root = document.documentElement;

  root.classList.toggle("dark", theme !== "light");
  root.style.setProperty("--theme-color", themeColor);
  root.style.setProperty("--theme-color-soft", `${themeColor}22`);
  root.style.setProperty("--theme-color-ring", `${themeColor}33`);
  root.style.setProperty("--theme-color-shadow", `${themeColor}40`);

  localStorage.setItem("pulse_theme", theme);
  localStorage.setItem("pulse_theme_color", themeColor);
};

export const applyStoredTheme = () => {
  applyClientTheme({
    theme: localStorage.getItem("pulse_theme") || defaultTheme.theme,
    themeColor: localStorage.getItem("pulse_theme_color") || defaultTheme.themeColor
  });
};
