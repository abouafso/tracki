/** A brief Tracki slash marks a successful auth transition. */
export async function animateAuthExit(element: Element | null, direction: "forward" | "back") {
  if (!element || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof element.animate !== "function") return;

  const mark = document.createElement("div");
  mark.setAttribute("aria-hidden", "true");
  Object.assign(mark.style, {
    position: "fixed", bottom: "max(24px, env(safe-area-inset-bottom))", zIndex: "9999",
    pointerEvents: "none", width: "48px", height: "90px",
    [direction === "forward" ? "right" : "left"]: "0",
    display: "flex", alignItems: "end", gap: "8px", overflow: "hidden",
  });
  for (const height of ["48px", "82px"]) {
    const slash = document.createElement("span");
    Object.assign(slash.style, { display: "block", width: "8px", height, background: "#ff0000", transform: "skewX(-35deg)", flexShrink: "0" });
    mark.appendChild(slash);
  }

  try {
    document.body.appendChild(mark);
    const sign = direction === "forward" ? 1 : -1;
    // Keep fixed navigation anchored to the viewport while the content moves.
    const screen = (element.firstElementChild ?? element).animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${-sign * 8}px)` }],
      { duration: 200, easing: "cubic-bezier(.4, 0, 1, 1)", fill: "forwards" },
    );
    const accent = mark.animate(
      [{ opacity: 0, transform: `translateX(${sign * 36}px)` }, { opacity: 1, offset: .35 }, { opacity: 0, transform: `translateX(${-sign * 30}px)` }],
      { duration: 200, easing: "ease-out" },
    );
    await Promise.race([
      Promise.all([screen.finished, accent.finished]),
      new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
    ]);
  } catch {
    // A cancelled or unsupported animation must never block authentication.
  } finally {
    mark.remove();
  }
}
