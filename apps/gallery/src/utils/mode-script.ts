import { MODE_STORAGE_KEY } from "@/constants/site";

/** Runs before paint: applies the saved mode, or the system's, so dark visitors never see a light flash. */
export const MODE_SCRIPT = `(function(){try{var m=localStorage.getItem(${JSON.stringify(MODE_STORAGE_KEY)});if(m!=="light"&&m!=="dark"){m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(m==="dark"){document.documentElement.classList.add("dark")}}catch(e){}})();`;
