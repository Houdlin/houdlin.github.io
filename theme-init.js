(function () {
  if (localStorage.getItem("houdlin_eye-care") === "true") {
    document.documentElement.setAttribute("data-theme", "eye-care");
    return;
  }
  var theme = localStorage.getItem("houdlin_theme");
  var resolved = (theme === "auto")
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : theme;
  if (resolved === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
