import { THEME_COOKIE_NAME, THEME_STORAGE_KEY } from '../theme.ts'

// Runs synchronously in <head> before the stylesheet, so the first paint already
// has the right theme. Mirrors the preference into a cookie so server-rendered
// pages and client navigation keep the same data-theme attribute.
export const themeInitScript = `(function(){var d=document.documentElement;var p=d.dataset.theme||'system';try{var v=window.localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(v==='light'||v==='dark'||v==='system')p=v}catch(e){}d.dataset.theme=p;try{document.cookie=${JSON.stringify(`${THEME_COOKIE_NAME}=`)} + p + '; path=/; max-age=31536000; samesite=lax'}catch(e){}})();`