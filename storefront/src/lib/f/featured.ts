import type { Pair } from "./types"

// F's 13 featured products, with the names and one-line pitches written for the redesign. The hydration pick (p09)
// was the Isntree Hyaluronic Acid Aqua Gel Cream; it is hard to restock, so the COSRX snail essence took its place.
interface Featured {
  fid: string
  name: Pair
  why?: Pair
}

export const FEATURED: Record<string, Featured> = {
  "cosrx-low-ph-good-morning-gel-cleanser": { fid: "p01", name: { ar: "غسول الجل الصباحي منخفض الحموضة", en: "Low pH Good Morning Gel Cleanser" }, why: { ar: "غسول لطيف ما بيشدّ البشرة، للصبح والمسا.", en: "A gentle wash that won't leave skin tight, morning and night." } },
  "skin-1004-centella-light-cleansing-oil-200ml": { fid: "p02", name: { ar: "زيت تنظيف سنتيلا الخفيف", en: "Centella Light Cleansing Oil" }, why: { ar: "بيذوّب الواقي والمكياج قبل الغسول.", en: "Melts sunscreen and makeup before your cleanser." } },
  "anua-heartleaf-77-soothing-toner": { fid: "p03", name: { ar: "تونر هارتليف 77% المهدّئ", en: "Heartleaf 77% Soothing Toner" }, why: { ar: "بيهدّي الاحمرار وبيرطّب بدون لمعة.", en: "Calms redness and hydrates without shine." } },
  "some-by-mi-miracle-toner-150ml": { fid: "p04", name: { ar: "تونر المعجزة AHA BHA PHA", en: "AHA BHA PHA 30 Days Miracle Toner" }, why: { ar: "تقشير لطيف للحبوب والمسام.", en: "Gentle exfoliation for breakouts and pores." } },
  "anua-niacinamide-10-txa-4-serum-30ml": { fid: "p05", name: { ar: "سيروم نياسيناميد 10 + TXA 4", en: "Niacinamide 10 + TXA 4 Serum" }, why: { ar: "للبقع وتوحيد لون البشرة، وبيخفّف اللمعة.", en: "For dark spots and an even tone, with less shine." } },
  "skin-1004-madagascar-centella-ampoule-serum-100ml": { fid: "p06", name: { ar: "أمبول سنتيلا مدغشقر", en: "Madagascar Centella Ampoule" }, why: { ar: "سنتيلا بتهدّي البشرة المتحسسة وبترطّبها.", en: "Centella that calms and hydrates stressed skin." } },
  "axis-y-dark-spot-correcting-glow-serum-50ml": { fid: "p07", name: { ar: "سيروم تصحيح البقع الداكنة", en: "Dark Spot Correcting Glow Serum" }, why: { ar: "لآثار الحبوب، وبيعطي البشرة إشراقة.", en: "For post-acne marks, with a healthy glow." } },
  "dralthea-345-relief-cream-moisturizer": { fid: "p08", name: { ar: "كريم 345 المهدّئ", en: "345 Relief Cream" }, why: { ar: "مرطّب خفيف ما بيسدّ المسام.", en: "A light moisturizer that won't clog pores." } },
  "cosrx-advanced-snail-96-mucin-power-essence": { fid: "p09", name: { ar: "إيسنس الحلزون 96", en: "Advanced Snail 96 Mucin Power Essence" }, why: { ar: "خلاصة حلزون 96% بترطّب البشرة وبتهدّيها، بقوام خفيف.", en: "96% snail mucin that hydrates and soothes, in a light texture." } },
  "beauty-of-joseon-relief-sun-rice-probiotics-50ml": { fid: "p10", name: { ar: "واقي شمس الأرز والبروبيوتيك SPF50+", en: "Relief Sun Rice + Probiotics SPF50+" }, why: { ar: "بدون أثر أبيض، وخفيف تحت المكياج.", en: "No white cast, and light under makeup." } },
  "skin1004-centella-hyalu-cica-water-fit-sun-serum-50ml": { fid: "p11", name: { ar: "سيروم واقي شمس هيالو سيكا", en: "Hyalu-Cica Water-Fit Sun Serum" }, why: { ar: "قوام مائي بيناسب البشرة الدهنية.", en: "A watery finish that suits oily skin." } },
  "beauty-of-joseon-revive-eye-serum-ginseng-retinal-30ml": { fid: "p12", name: { ar: "سيروم العيون جينسنغ + ريتينال", en: "Revive Eye Serum Ginseng + Retinal" }, why: { ar: "للهالات والخطوط الرفيعة حول العيون.", en: "For dark circles and fine lines around the eyes." } },
  "eqqualberry-vitamin-illuminating-serum": { fid: "eqb", name: { ar: "سيروم فيتامين للإشراقة", en: "Vitamin Illuminating Serum" } },
}

/** F id (p01 to p12, eqb) to product handle. */
export const FEATURED_HANDLE: Record<string, string> = Object.fromEntries(
  Object.entries(FEATURED).map(([h, f]) => [f.fid, h])
)
