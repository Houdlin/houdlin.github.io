(function () {
  if (localStorage.getItem("houdlin_eye-care") === "true") {
    document.documentElement.setAttribute("data-theme", "eye-care");
  } else if (localStorage.getItem("houdlin_theme") === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
