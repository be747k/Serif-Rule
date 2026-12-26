let lockCount = 0;
let savedHtmlOverflowY: string | null = null;

export function isPageScrollLocked(): boolean {
  return lockCount > 0;
}

export function lockPageScroll(): () => void {
  if (typeof document === "undefined") {
    return () => {};
  }

  const root = document.documentElement;
  if (lockCount === 0) {
    savedHtmlOverflowY = root.style.overflowY;
    root.style.overflowY = "hidden";
    root.setAttribute("data-scroll-locked", "1");
  }
  lockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      root.style.overflowY = savedHtmlOverflowY ?? "";
      savedHtmlOverflowY = null;
      root.removeAttribute("data-scroll-locked");
    }
  };
}
