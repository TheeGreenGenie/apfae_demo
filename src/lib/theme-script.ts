/**
 * Runs in <head> before first paint. Applies a saved light/dark choice immediately so a
 * statically generated page never paints in the wrong theme and then flips ("theme flash").
 * Wrapped in try/catch: storage can be unavailable (private mode, blocked site data).
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("afroplus-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;
