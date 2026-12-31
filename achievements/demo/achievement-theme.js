// V5 純展示轉接。呼叫端先由正式館 ID 決定 theme。
export function scene(config, { theme, now = new Date(), mobile = false,
  manual = null, focus = false, base }) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", {
    timeZone: config.timeZone, hourCycle: "h23", hour: "2-digit"
  }).format(now));
  const index = config.phases.findLastIndex(p => p.start <= hour);
  const phase = manual ?? (index < 0 ? config.phases.length - 1 : index);
  if (!Number.isInteger(phase) || !config.phases[phase]) throw RangeError("Invalid phase");
  const {plate, name, start, scene: label, ...lighting} = config.phases[phase];
  const root = new URL(base);
  if (!root.pathname.endsWith("/")) throw Error("Use a directory URL ending in /");
  const url = file => new URL(file, root).href;
  const v = config.venues.find(x => x.theme === theme);
  const mode = mobile ? "mobile" : "desktop";
  const focused = Boolean(v && focus);
  let edge = 0;
  const positions = config.venues.map(x => ({theme:x.theme, point:!focused ? x[mode] :
    x === v ? config.focus[mode] : config.focus[mobile ? "smallRim" : "rim"][edge++]}));
  return { phase, name, label, world:focused ? theme : "map", positions,
    background:url(plate), texture:v ? url("art/" + v.texture) : null,
    seal:v ? url("art/" + theme + "-seal.png") : null,
    tokens:{ ...lighting, ...(focused ? v.world : {}), ...(v ? {
      "--ach-orbit":v.tone, "--ach-card":v.card.primary,
      "--ach-accent":v.card.accent, "--ach-tint":v.card.tint
    } : {}) } };
}
// 切館或解除聚焦時清除上一館參數，保留宿主其他行內樣式。
export function applyScene(element, next, previous) {
  for (const key of Object.keys(previous?.tokens ?? {})) element.style.removeProperty(key);
  element.dataset.phase = String(next.phase);
  element.dataset.world = next.world;
  for (const [key, value] of Object.entries(next.tokens)) element.style.setProperty(key, value);
  return next;
}
