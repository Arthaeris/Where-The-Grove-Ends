// DRAW: the screens are trees of simple nodes (VStack, HStack, ZStack, Text, Button ...), first made for the widget. This file turns such a tree into HTML.
// Each function takes props and children in any order. Sizes are points of a page 342 x 554, which main.js scales to the window.
// New screens do not have to use this: any HTML element can stand in a tree, too.
const node = t => (...parts) => {
  const n = { t, p: {}, c: [] };
  const add = x => { if (x == null || x === false || x === "") return; if (Array.isArray(x)) x.forEach(add); else if (typeof x === "object" && !x.t && !(x instanceof Node)) Object.assign(n.p, x); else n.c.push(x); };
  parts.forEach(add); return n;
};
const [VStack, HStack, ZStack, Group, Text, Icon, Image, Rectangle, Circle, Ellipse, Path, Button] = ["VStack", "HStack", "ZStack", "Group", "Text", "Icon", "Image", "Rectangle", "Circle", "Ellipse", "Path", "Button"].map(node);

const paint = c => (typeof c === "string" ? c : c.linear ? "linear-gradient(" + c.linear.map(paint).join() + ")" : c.opacity !== undefined ? "color-mix(in srgb, " + paint(c.color) + " " + c.opacity * 100 + "%, transparent)" : "none"), WEIGHT = { regular: 400, semibold: 600, bold: 700 };
const startOf = a => (/eading/.test(a) ? "start" : /railing/.test(a) ? "end" : "center"), topOf = a => (/^top/.test(a) ? "start" : /^bottom/.test(a) ? "end" : "center");
// pictures are kept and used again, so that nothing flickers when a screen is drawn anew
const kept = new Map; let used = new Map;
function imageOf(src) { const i = used.get(src) ?? 0, l = kept.get(src) ?? kept.set(src, []).get(src); used.set(src, i + 1); if (!l[i]) { l[i] = document.createElement("img"); l[i].src = src; l[i].draggable = false; l[i].alt = ""; } return l[i]; }

// a health bar goes from its old width to the new one, a moment after the blow
const widths = new Map;
function glide(e, key, to) { const from = widths.get(key); widths.set(key, to); if (from === undefined || from === to) return; requestAnimationFrame(() => { e.animate([{ width: from + "px" }, { width: from + "px", offset: 0.5 }, { width: to + "px" }], { duration: 900, easing: "ease-out" }); }); }

const moved = m => "translate(" + m.dx + "px," + m.dy + "px) scale(" + m.by + ")";
function build(n, inside, ink) {
  if (n instanceof Node) return n;
  if (typeof n !== "object") return document.createTextNode(n);
  const p = n.p, live = n.t === "Button" && p.action !== "stay", e = n.t === "Image" ? imageOf(n.c[0]) : document.createElement(live ? "button" : "div"), st = { boxSizing: "border-box" }, pad = p.padding, px = x => x + "px";
  ink = p.color ? paint(p.color) : ink;
  const full = k => p[k] === "infinity" || (n.t === "Button" && n.c[0]?.p?.[k] === "infinity"), wide = full("maxWidth"), high = full("maxHeight");
  if (pad !== undefined) st.padding = typeof pad === "number" ? px(pad) : [pad.top ?? pad.vertical, pad.trailing ?? pad.horizontal, pad.bottom ?? pad.vertical, pad.leading ?? pad.horizontal].map(x => px(x ?? 0)).join(" ");
  if ((wide && inside === "HStack") || (high && inside === "VStack")) Object.assign(st, { flex: "1 1 0", minWidth: 0, minHeight: 0 });
  if (wide && inside !== "HStack") st.width = "100%"; else if (typeof p.maxWidth === "number") st.maxWidth = px(p.maxWidth);
  if (high && inside !== "VStack") st.height = "100%";
  if (p.width !== undefined) Object.assign(st, { width: px(p.width), flexShrink: 0 });
  if (p.height !== undefined) Object.assign(st, { height: px(p.height), flexShrink: 0 });
  const back = p.background ?? p.containerBackground; if (back) st.background = paint(back);
  if (p.cornerRadius) st.borderRadius = p.cornerRadius === "concentric" ? "16px" : px(p.cornerRadius);
  if (p.clip === "none") st.overflow = "hidden"; else if (p.clip) Object.assign(st, { borderRadius: "999px", overflow: "hidden" });
  if (p.border) Object.assign(st, { outline: p.border.width + "px solid " + paint(p.border.color), outlineOffset: px(-p.border.width) });
  if (p.opacity !== undefined) st.opacity = p.opacity;
  if (p.offset) Object.assign(st, { position: "relative", left: px(p.offset.x ?? 0), top: px(p.offset.y ?? 0) });
  if (p.move) Object.assign(st, { transformOrigin: px(p.move.x) + " " + px(p.move.y), transform: moved(p.move) }); // {x, y: the point that moves, dx, dy: how far, by: how much larger}
  if (p.id) e.dataset.id = p.id;
  if (p.hidden) st.visibility = "hidden";
  const frame = p.frameAlign ?? "center", H = startOf(frame), V = topOf(frame), a = p.align ?? "center", kids = () => n.c.forEach(c => e.append(build(c, n.t, ink)));
  if (n.t === "Text") {
    const lines = p.lineLimit ?? 1;
    Object.assign(st, { display: "flex", justifyContent: H, alignItems: V, color: ink, fontSize: px(p.font), lineHeight: 1.2, fontWeight: WEIGHT[p.weight] ?? 400, whiteSpace: lines > 1 ? "normal" : "nowrap", textAlign: p.textAlign ?? "start" });
    e.className = "t" + (p.transition ? " pop" : ""); e.dataset.least = p.minScale ?? 1; e.append(n.c.join(""));
  } else if (n.t === "Icon") {
    const name = n.c[0], d = ICONS[name]; if (!d) console.warn("No icon " + name + " in icons.js");
    Object.assign(st, { display: "flex", alignItems: "center", justifyContent: "center" });
    e.innerHTML = '<svg viewBox="0 0 256 256" width="' + p.font + '" height="' + p.font + '" fill="' + ink + '" aria-hidden="true"><path d="' + (d?.[p.style === "bold" ? 1 : 0] ?? d?.[0] ?? "") + '"/></svg>';
  } else if (n.t === "Image") { e.removeAttribute("style"); Object.assign(st, { objectFit: p.mode === "fill" ? "cover" : "contain", objectPosition: p.position ?? "50% 50%", filter: p.look === "shadow" ? "brightness(0) opacity(.22)" : "", display: "block" }); }
  else if (n.t === "Path") {
    e.innerHTML = '<svg viewBox="0 0 1 1" preserveAspectRatio="none" width="100%" height="100%" style="display:block"><path d="' + p.d.map(q => q.join(" ")).join("") + '" fill="' + paint(p.fill) + '"/></svg>';
  } else if (["Rectangle", "Circle", "Ellipse"].includes(n.t)) {
    Object.assign(st, { width: st.width ?? "100%", height: st.height ?? "100%", borderRadius: n.t === "Rectangle" ? 0 : "50%" });
    if (p.fill) st.background = paint(p.fill); if (p.glide) glide(e, p.glide, p.width); if (p.stroke) st.border = p.lineWidth + "px solid " + paint(p.stroke);
  } else if (n.t === "HStack") { Object.assign(st, { display: "flex", justifyContent: H, alignItems: topOf(a), gap: px(p.spacing ?? 8) }); kids(); }
  else if (n.t === "VStack") { Object.assign(st, { display: "flex", flexDirection: "column", justifyContent: V, alignItems: startOf(a), gap: px(p.spacing ?? 8) }); kids(); }
  else {
    // all children lie on each other. align: how they stand to each other, frameAlign: where they stand in the frame
    const [x, y] = p.frameAlign || (n.c.length < 2 && (p.width !== undefined || p.height !== undefined)) ? [H, V] : [startOf(a), topOf(a)];
    Object.assign(st, { display: "grid", gridTemplate: "minmax(0,1fr) / minmax(0,1fr)", justifyItems: x, alignItems: y }); kids();
    [...e.children].forEach((k, i) => { k.style.gridArea = "1 / 1"; k.style.zIndex = i; }); // the order is said aloud: Safari would lift a 3D canvas over what follows it
  }
  Object.assign(e.style, st);
  if (live) { e.type = "button"; e.setAttribute("aria-label", p.label ?? ""); e.dataset.action = p.action; e.onclick = () => tapped(p.action, p.args); }
  return e;
}
// texts that are too long get smaller, down to their least size
function fit(root) {
  const l = [...root.querySelectorAll(".t")], over = e => Math.max(e.scrollWidth / Math.max(1, e.clientWidth), (e.offsetLeft - e.parentElement.offsetLeft + e.scrollWidth) / Math.max(1, e.parentElement.clientWidth + 1));
  for (let step = 0; step < 6; step++) {
    const now = l.map(e => (over(e) > 1.01 ? over(e) : 0)); let any = false;
    l.forEach((e, i) => { if (!now[i]) return; const size = parseFloat(e.style.fontSize), first = +(e.dataset.first ??= size), next = Math.max(first * e.dataset.least, size / Math.min(1.15, now[i])); if (next < size - 0.05) { e.style.fontSize = next + "px"; any = true; } });
    if (!any) break;
  }
}
