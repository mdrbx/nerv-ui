import { NERV_THEMES, NERV_DENSITIES, NERV_FX_MODES, type NervTheme } from "./types";

export interface NervInitScriptOptions {
  storageKey?: string;
  defaultTheme?: NervTheme;
  targetSelector?: string;
}

/**
 * Generates a small synchronous inline bootstrap script that restores theme,
 * density, and FX attributes on .nerv-shell before first paint (zero FOUC).
 * Safe to inject via Next.js <Script strategy="beforeInteractive" /> or inline <script>.
 * If executed before .nerv-shell is parsed, attaches a self-disconnecting MutationObserver
 * that stamps the element the instant it enters the DOM (prior to first paint).
 */
export function getNervThemeInitScript(options: NervInitScriptOptions = {}): string {
  const storageKey = options.storageKey ?? "nerv-ui";
  const defaultTheme = options.defaultTheme ?? "original";
  const targetSelector = options.targetSelector ?? ".nerv-shell";

  return `(function(){try{var T=${JSON.stringify(NERV_THEMES)};var D=${JSON.stringify(NERV_DENSITIES)};var F=${JSON.stringify(NERV_FX_MODES)};var q=new URLSearchParams(location.search);var key=${JSON.stringify(storageKey)};var t=q.get("theme")||localStorage.getItem(key+":theme")||${JSON.stringify(defaultTheme)};if(T.indexOf(t)===-1)t=${JSON.stringify(defaultTheme)};var d=q.get("density")||localStorage.getItem(key+":density")||"normal";if(D.indexOf(d)===-1)d="normal";var f=q.get("fx")||localStorage.getItem(key+":fx");if(f&&F.indexOf(f)===-1)f=null;if(q.get("theme"))localStorage.setItem(key+":theme",t);if(q.get("density"))localStorage.setItem(key+":density",d);if(q.get("fx")&&f)localStorage.setItem(key+":fx",f);var apply=function(el){if(!el)return;el.setAttribute("data-theme",t);el.setAttribute("data-density",d);if(f){el.setAttribute("data-fx",f);el.setAttribute("data-halation",f==="off"||t==="mono"||t==="blueprint"?"off":"on");}};apply(document.documentElement);var sel=${JSON.stringify(targetSelector)};var found=document.querySelector(sel);if(found){apply(found);}else if(typeof MutationObserver!=="undefined"){var obs=new MutationObserver(function(){var el=document.querySelector(sel);if(el){apply(el);obs.disconnect();}});obs.observe(document.documentElement,{childList:true,subtree:true});document.addEventListener("DOMContentLoaded",function(){apply(document.querySelector(sel));obs.disconnect();},{once:true});}}catch(e){}})();`;
}
