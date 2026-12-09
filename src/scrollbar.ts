/* A custom scrollbar drawn over a scrolling element, in the app's style.
 * The native scrollbar is hidden (CSS class .cs-hide); wheel, touch and keyboard scrolling
 * still work natively. The rail is position:fixed and follows the element's box, so it
 * also works for elements with rounded corners and overflow. */

interface Options { inset?: number; offset?: number }

export function customScrollbar(el: HTMLElement, { inset = 10, offset = 4 }: Options = {}) {
  el.classList.add("cs-hide");
  const rail = document.createElement("div");
  rail.className = "cs-rail";
  const thumb = document.createElement("div");
  thumb.className = "cs-thumb";
  rail.append(thumb);
  document.body.append(rail);

  let idle = 0;
  const wake = () => {
    rail.classList.add("active");
    clearTimeout(idle);
    idle = window.setTimeout(() => rail.classList.remove("active"), 900);
  };

  const update = () => {
    const r = el.getBoundingClientRect();
    const { scrollHeight: sh, clientHeight: ch, scrollTop: st } = el;
    const visible = r.height > 0 && sh > ch + 1;
    rail.style.display = visible ? "" : "none";
    if (!visible) return;
    const top = r.top + inset, height = r.height - inset * 2;
    rail.style.transform = `translate(${Math.round(r.right - offset - 12)}px, ${Math.round(top)}px)`;
    rail.style.height = height + "px";
    const th = Math.max(36, (ch / sh) * height);
    const ty = (st / (sh - ch)) * (height - th);
    thumb.style.height = th + "px";
    thumb.style.transform = `translateY(${ty}px)`;
  };

  // drag the thumb
  thumb.addEventListener("pointerdown", e => {
    e.preventDefault(); e.stopPropagation();
    thumb.setPointerCapture(e.pointerId);
    rail.classList.add("dragging");
    const startY = e.clientY, startTop = el.scrollTop;
    const ratio = (el.scrollHeight - el.clientHeight) / (rail.clientHeight - thumb.offsetHeight);
    const move = (ev: PointerEvent) => { el.scrollTop = startTop + (ev.clientY - startY) * ratio; };
    const up = () => {
      rail.classList.remove("dragging");
      thumb.removeEventListener("pointermove", move);
      thumb.removeEventListener("pointerup", up);
      thumb.removeEventListener("pointercancel", up);
    };
    thumb.addEventListener("pointermove", move);
    thumb.addEventListener("pointerup", up);
    thumb.addEventListener("pointercancel", up);
  });
  // click on the rail: jump there
  rail.addEventListener("pointerdown", e => {
    if (e.target !== rail) return;
    const r = rail.getBoundingClientRect();
    const frac = (e.clientY - r.top - thumb.offsetHeight / 2) / (r.height - thumb.offsetHeight);
    el.scrollTo({ top: Math.max(0, Math.min(1, frac)) * (el.scrollHeight - el.clientHeight), behavior: "smooth" });
  });
  // pass the wheel through to the element when over the rail
  rail.addEventListener("wheel", e => { el.scrollBy({ top: e.deltaY, left: e.deltaX }); e.preventDefault(); }, { passive: false });

  el.addEventListener("scroll", () => { update(); wake(); }, { passive: true });
  el.addEventListener("pointerenter", wake);
  window.addEventListener("resize", update);
  const ro = new ResizeObserver(update);
  ro.observe(el);
  // content changes (pages re-rendered, sections added)
  new MutationObserver(() => requestAnimationFrame(update)).observe(el, { childList: true, subtree: true });
  for (const c of el.children) ro.observe(c);
  update();
  return update;
}
