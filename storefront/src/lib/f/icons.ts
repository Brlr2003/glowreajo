// Direction F's icon set (24px grid, 1.8 stroke, round caps), ported from the F prototype. Each value is the SVG body.
// Icons that point along the reading direction flip in Arabic (FLIP).

export const ICONS: Record<string, string> = {
  "search": "<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"M16 16l4.5 4.5\"/>",
  "bag": "<path d=\"M6 8h12l-1 12H7L6 8z\"/><path d=\"M9 8V6.5a3 3 0 0 1 6 0V8\"/>",
  "menu": "<path d=\"M4 7h16M4 12h16M4 17h16\"/>",
  "close": "<path d=\"M6 6l12 12M18 6L6 18\"/>",
  "clear": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M9.3 9.3l5.4 5.4M14.7 9.3l-5.4 5.4\"/>",
  "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4\"/>",
  "moon": "<path d=\"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z\"/>",
  "drop": "<path d=\"M12 3c4 4.5 6 7.8 6 10.5A6 6 0 0 1 6 13.5C6 10.8 8 7.5 12 3z\"/>",
  "check": "<path d=\"M5 12.5l4.5 4.5L19 7.5\"/>",
  "plus": "<path d=\"M12 5v14M5 12h14\"/>",
  "minus": "<path d=\"M5 12h14\"/>",
  "copy": "<rect x=\"8.5\" y=\"8.5\" width=\"11\" height=\"11\" rx=\"2.5\"/><path d=\"M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2\"/>",
  "chat": "<path d=\"M4.5 19.5l1.2-3.6A7.5 7.5 0 1 1 8.4 18.6l-3.9.9z\"/>",
  "whatsapp": "<path d=\"M4.5 19.5l1.2-3.6A7.5 7.5 0 1 1 8.4 18.6l-3.9.9z\"/><path class=\"ic-fill\" transform=\"translate(7.8 7.9) scale(.36)\" d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>",
  "phone": "<path transform=\"translate(1.2 1.2) scale(.9)\" d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>",
  "instagram": "<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle class=\"ic-fill\" cx=\"17.2\" cy=\"6.8\" r=\"1.1\"/>",
  "mail": "<rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2.5\"/><path d=\"M4.5 7.5l7.5 5.5 7.5-5.5\"/>",
  "arrow": "<path d=\"M5 12h14M13 6l6 6-6 6\"/>",
  "back": "<path d=\"M19 12H5M11 6l-6 6 6 6\"/>",
  "chev": "<path d=\"M9 6l6 6-6 6\"/>",
  "chev-down": "<path d=\"M6 9l6 6 6-6\"/>",
  "trash": "<path d=\"M4.5 7h15M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7M6.5 7l.8 11.6A2 2 0 0 0 9.3 20.5h5.4a2 2 0 0 0 2-1.9L17.5 7M10 11v5.5M14 11v5.5\"/>",
  "truck": "<path d=\"M2.8 6.5h11v9.5h-11zM13.8 9.5h3.6l3 3.2v3.3h-6.6\"/><circle cx=\"7\" cy=\"17.6\" r=\"1.8\"/><circle cx=\"17\" cy=\"17.6\" r=\"1.8\"/>",
  "cash": "<rect x=\"3\" y=\"6.5\" width=\"18\" height=\"11\" rx=\"2.5\"/><circle cx=\"12\" cy=\"12\" r=\"2.6\"/><path d=\"M6.5 9.8v4.4M17.5 9.8v4.4\"/>",
  "tag": "<path d=\"M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.6 6.6a1.5 1.5 0 0 1-2.1 0z\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/>",
  "globe": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M3.5 12h17M12 3.5c2.3 2.5 3.5 5.3 3.5 8.5s-1.2 6-3.5 8.5c-2.3-2.5-3.5-5.3-3.5-8.5s1.2-6 3.5-8.5z\"/>",
  "home": "<path d=\"M4 11l8-6.5 8 6.5\"/><path d=\"M6.2 9.4V19.5h11.6V9.4\"/><path d=\"M10 19.5v-5h4v5\"/>",
  "heart": "<path d=\"M12 19.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z\"/>",
  "info": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 11v5.2M12 7.8v.2\"/>",
  "alert": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.5v5.3M12 16.3v.2\"/>",
  "help": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M9.6 9.6a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6M12 16.8v.2\"/>",
  "refresh": "<path d=\"M19 12a7 7 0 1 1-2.05-4.95\"/><path d=\"M19 4.5V8h-3.5\"/>",
  "external": "<path d=\"M14 4.5h5.5V10M19.5 4.5L11 13\"/><path d=\"M17 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1H10\"/>",
  "share": "<path d=\"M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5\"/>",
  "link": "<path d=\"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1\"/><path d=\"M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1\"/>",
  "book": "<path d=\"M4.5 5.5c2.8-1 5.3-.8 7.5 1 2.2-1.8 4.7-2 7.5-1v13c-2.8-1-5.3-.8-7.5 1-2.2-1.8-4.7-2-7.5-1z\"/><path d=\"M12 6.5v13\"/>",
  "pin": "<path d=\"M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z\"/><circle cx=\"12\" cy=\"10\" r=\"2.4\"/>",
  "shield": "<path d=\"M12 3.5l7 2.8v5.2c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6.3z\"/><path d=\"M8.8 12l2.2 2.2 4.2-4.4\"/>",
  "clock": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.5V12l3 2\"/>",
  "calendar": "<rect x=\"4\" y=\"5.5\" width=\"16\" height=\"14\" rx=\"2.5\"/><path d=\"M4 10h16M8.5 3.5v4M15.5 3.5v4\"/>",
  "filter": "<path d=\"M4 7h10M18 7h2M4 17h4M12 17h8\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"10\" cy=\"17\" r=\"2\"/>",
  "sort": "<path d=\"M7 4.5v15M4 16.5l3 3 3-3M17 19.5v-15M14 7.5l3-3 3 3\"/>",
  "edit": "<path d=\"M4.5 19.5l1-4L15.8 5.2a2.1 2.1 0 0 1 3 3L8.5 18.5z\"/><path d=\"M13.8 7.2l3 3\"/>",
  "user": "<circle cx=\"12\" cy=\"8\" r=\"3.8\"/><path d=\"M4.5 20c1.2-3.7 4-5.6 7.5-5.6s6.3 1.9 7.5 5.6\"/>",
  "lock": "<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2.5\"/><path d=\"M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5\"/>",
  "message": "<path d=\"M6.5 4.5h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4 3.5v-3.5h.5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z\"/>",
  "eye": "<path d=\"M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
  "lips": "<path d=\"M3 12c2.2-3 4.3-4.6 6.3-4.6 1.1 0 2 .6 2.7 1.3.7-.7 1.6-1.3 2.7-1.3 2 0 4.1 1.6 6.3 4.6-2.6 3.6-5.6 5.4-9 5.4s-6.4-1.8-9-5.4z\"/><path d=\"M3 12h18\"/>",
  "jar": "<rect x=\"5\" y=\"9\" width=\"14\" height=\"10.5\" rx=\"3\"/><path d=\"M6.5 9V6.5A1.5 1.5 0 0 1 8 5h8a1.5 1.5 0 0 1 1.5 1.5V9\"/>",
  "droplets": "<path d=\"M8.5 4c2.4 2.7 3.6 4.6 3.6 6.3a3.6 3.6 0 0 1-7.2 0C4.9 8.6 6.1 6.7 8.5 4z\"/><path d=\"M16 10c2.2 2.4 3.3 4.2 3.3 5.7a3.3 3.3 0 0 1-6.6 0c0-1.5 1.1-3.3 3.3-5.7z\"/>",
  "flask": "<path d=\"M9.5 3.5h5\"/><path d=\"M10.5 3.5v5.3L5.3 17.9A1.8 1.8 0 0 0 6.9 20.5h10.2a1.8 1.8 0 0 0 1.6-2.6L13.5 8.8V3.5\"/><path d=\"M7.7 14h8.6\"/>",
  "pipette": "<path d=\"M15.5 3.8a2.7 2.7 0 0 1 3.8 3.8l-1.6 1.6-3.8-3.8z\"/><path d=\"M12.6 7.6l3.8 3.8\"/><path d=\"M14.5 9.5l-7.8 7.8-3 .9.9-3 7.8-7.8\"/>",
  "layers": "<path d=\"M12 4l8.5 4.3L12 12.6 3.5 8.3z\"/><path d=\"M3.5 12.3L12 16.6l8.5-4.3\"/><path d=\"M3.5 16.2L12 20.5l8.5-4.3\"/>",
  "leaf": "<path d=\"M5 19.5c-.5-8.5 4.5-14.5 15-15 .4 10-5.6 15.4-15 15z\"/><path d=\"M5 19.5c2.6-4.6 5.6-7.6 9.5-9.8\"/>",
  "package": "<path d=\"M3.8 7.6L12 3.5l8.2 4.1v8.8L12 20.5l-8.2-4.1z\"/><path d=\"M3.8 7.6L12 11.7l8.2-4.1M12 11.7v8.8\"/>",
  "gift": "<rect x=\"4\" y=\"9\" width=\"16\" height=\"11\" rx=\"2\"/><path d=\"M12 9v11M4 13.5h16\"/><path d=\"M12 9C10.5 5.5 6.5 5 6.5 7.5S10 9 12 9zM12 9c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z\"/>",
}

export const FLIP: Record<string, true> = { arrow: true, back: true, chev: true }

/** Category icon names from Category Settings to F icons; some categories are matched by handle. */
const CAT_ICON: Record<string, string> = { droplets: "droplets", flask: "flask", pipette: "pipette", layers: "layers", sun: "sun", leaf: "leaf", package: "package", sparkles: "drop" }
const CAT_BY_HANDLE: Record<string, string> = { "eye-patches": "eye", lips: "lips", cream: "jar" }

export function catIcon(c: { icon?: string | null; h?: string } | null | undefined): string {
  if (!c) return "drop"
  return (c.icon && CAT_ICON[c.icon]) || (c.h && CAT_BY_HANDLE[c.h]) || "drop"
}
