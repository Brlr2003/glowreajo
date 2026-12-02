import type { Pair } from "@/lib/f/types"

// The quiz's routine steps and the catalog products it may offer on "swap" after F's own picks, when they suit her
// answers: the skin types they suit (from the catalog), gentle (fine for sensitive skin), the concerns they help
// with, and one line on why. Only the ones in stock reach the browser (data.ts).

export type StepKey = "oil" | "cleanser" | "toner" | "serum" | "moisturizer" | "sunscreen"
export const STEP_KEYS: StepKey[] = ["oil", "cleanser", "toner", "serum", "moisturizer", "sunscreen"]

export interface Extra {
  h: string
  skin: string[]
  gentle: boolean
  helps: string[]
  why: Pair
}

const ALL4 = ["dry", "oily", "combo", "normal"]

export const EXTRA: Record<StepKey, Extra[]> = {
  oil: [
    { h: "medicube-zero-pore-blackhead-deep-cleansing-oil", skin: ["oily", "combo", "normal"], gentle: true, helps: ["pores", "acne"],
      why: { ar: "بيذوّب الرؤوس السوداء والواقي من جوّا المسام.", en: "Melts blackheads and sunscreen out of the pores." } },
    { h: "haruharu-wonder-moisture-cleansing-oil-150ml", skin: ALL4, gentle: true, helps: ["dryness", "spots", "redness", "sun"],
      why: { ar: "تسع مكوّنات بس، بيشيل المكياج والواقي وبيخلّي البشرة طرية.", en: "Just nine ingredients: lifts makeup and sunscreen, leaves skin soft." } },
  ],
  cleanser: [
    { h: "skin-1004-centella-ampoule-foam-125-ml", skin: ["dry", "combo", "normal"], gentle: true, helps: ["redness", "dryness", "sun"],
      why: { ar: "رغوة سنتيلا بحموضة 5، بتنظّف بدون ما تنشّف البشرة.", en: "A pH 5 centella foam that cleans without drying." } },
    { h: "haruharu-wonder-black-rice-moisture-55-soft-cleansing-gel-100ml", skin: ALL4, gentle: true, helps: ["dryness", "redness"],
      why: { ar: "جل لطيف بحموضة 5.5، بيشيل الواقي وما بيشدّ البشرة.", en: "A soft pH 5.5 gel that lifts sunscreen without tightness." } },
    { h: "isntree-onion-newpair-cleansing-foam-150ml", skin: ["oily", "combo", "normal"], gentle: false, helps: ["acne", "spots", "pores"],
      why: { ar: "رغوة بالنياسيناميد بتنظّف المسام وبتخفّف آثار الحبوب.", en: "A niacinamide foam that clears pores and fades post-acne marks." } },
    { h: "cosrx-advanced-snail-mucin-gel-cleanser", skin: ["dry", "combo", "normal"], gentle: true, helps: ["dryness", "redness"],
      why: { ar: "غسول جل بالحلزون، بينظّف وبيحافظ على رطوبة البشرة.", en: "A snail mucin gel that cleans and keeps moisture in." } },
  ],
  toner: [
    { h: "skin1004-centella-toning-toner-210ml", skin: ALL4, gentle: true, helps: ["redness", "pores", "acne"],
      why: { ar: "سنتيلا مع PHA لطيف، بيهدّي البشرة وبينعّم ملمسها.", en: "Centella with a gentle PHA to calm skin and smooth its texture." } },
    { h: "axis-y-daily-purifying-treatment-toner-200ml", skin: ["oily", "combo"], gentle: false, helps: ["acne", "pores"],
      why: { ar: "BHA مع السنتيلا وشجرة الشاي، بينظّف المسام وبيخفّف الحبوب.", en: "BHA with centella and tea tree to clear pores and calm breakouts." } },
  ],
  serum: [
    { h: "eqqualberry-vitamin-illuminating-serum", skin: ALL4, gentle: false, helps: ["spots", "dryness"],
      why: { ar: "فيتامينات بتصحّي البشرة الباهتة وبتوحّد لونها.", en: "Vitamins that wake up dull skin and even its tone." } },
    { h: "anua-azelaic-acid-10-hyaluron-redness-soothing-serum", skin: ALL4, gentle: true, helps: ["redness", "acne"],
      why: { ar: "أزيليك أسيد 10% للاحمرار والحبوب، ومعه ترطيب.", en: "Azelaic acid 10% for redness and breakouts, with hydration." } },
    { h: "la-vie-jad-clarifying-tea-tree-serum-30ml", skin: ["oily", "combo"], gentle: false, helps: ["acne", "pores", "spots"],
      why: { ar: "شجرة الشاي مع الساليسيليك، للحبوب اللي بتطلع وبتروح.", en: "Tea tree with salicylic acid, for breakouts that come and go." } },
    { h: "eqqualberry-hyaltoin-flooding-serum", skin: ["dry", "combo", "normal"], gentle: true, helps: ["dryness", "redness"],
      why: { ar: "ترطيب عميق بقوام خفيف ما بيلزّق.", en: "Deep hydration in a light texture that never feels sticky." } },
    { h: "skin-1004-centella-tone-brightening-capsule-ampoule-serum-100ml", skin: ["dry", "combo", "normal"], gentle: true, helps: ["spots", "redness"],
      why: { ar: "نياسيناميد وترانيكساميك مع السنتيلا، للبقع والبهتان.", en: "Niacinamide and tranexamic acid with centella, for spots and dullness." } },
  ],
  moisturizer: [
    { h: "dralthea-147-barrier-sensitive-skin-cream-moisturizer", skin: ["dry", "normal"], gentle: true, helps: ["dryness", "redness"],
      why: { ar: "سيراميدات وهيالورونيك، بيرمّم حاجز البشرة الجافة.", en: "Ceramides and hyaluronic acid to rebuild a dry skin barrier." } },
    { h: "isntree-hyaluronic-acid-aqua-gel-cream-100ml", skin: ["oily", "combo", "normal"], gentle: false, helps: ["dryness", "pores", "acne"],
      why: { ar: "جل مائي خفيف بيرطّب بعمق وما بيسدّ المسام.", en: "A light water gel that hydrates deeply without clogging pores." } },
    { h: "skin1004-madagascar-centella-cream-75ml", skin: ["dry", "combo", "normal"], gentle: true, helps: ["redness", "dryness"],
      why: { ar: "كريم سنتيلا بيهدّي الاحمرار وبيقوّي حاجز البشرة.", en: "A centella cream that calms redness and strengthens the barrier." } },
  ],
  sunscreen: [
    { h: "isntree-hyaluronic-acid-watery-sun-gel-spf50-pa-50ml", skin: ALL4, gentle: true, helps: ["dryness", "sun"],
      why: { ar: "جل مائي SPF50+ بيرطّب، وبدون أثر أبيض.", en: "A hydrating SPF50+ water gel with no white cast." } },
    { h: "beauty-of-joseon-relief-sun-aqua-fresh-rice-b5-50ml", skin: ["oily", "combo", "normal"], gentle: true, helps: ["pores", "acne", "sun"],
      why: { ar: "قوام خفيف كتير بماء الأرز والبانثينول، بدون أثر أبيض.", en: "An airy texture with rice water and panthenol, no white cast." } },
    { h: "axis-y-complete-no-stress-physical-sunscreen-v3-50ml", skin: ALL4, gentle: true, helps: ["redness", "sun"],
      why: { ar: "واقي معدني لطيف عالبشرة الحساسة، مع السنتيلا والبابونج.", en: "A gentle mineral sunscreen for sensitive skin, with centella and chamomile." } },
  ],
}

/** The one-line pitch of each extra product, by handle. */
export const EXTRA_WHY: Record<string, Pair> = Object.fromEntries(
  STEP_KEYS.flatMap((k: StepKey) => EXTRA[k].map((x: Extra) => [x.h, x.why] as [string, Pair]))
)
