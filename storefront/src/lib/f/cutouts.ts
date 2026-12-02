// Products that have a transparent cutout in /public/f/p/<handle>.webp (made on the Mac with Vision for the F
// prototype). Products added later show their store photo instead until a cutout is added here.
const LIST =
  "anua-azelaic-acid-10-hyaluron-redness-soothing-serum anua-heartleaf-77-soothing-toner " +
  "anua-niacinamide-10-txa-4-serum-30ml anua-pdrn-hyaluronic-acid-capsule-100-serum " +
  "anua-peach-70-niacin-serum-mask anua-white-daily-moisturizer aprilskin-carrotene-ipmp-clearing-solution " +
  "axis-y-complete-no-stress-physical-sunscreen-v3-50ml axis-y-daily-purifying-treatment-toner-200ml " +
  "axis-y-dark-spot-correcting-glow-cream-50ml axis-y-dark-spot-correcting-glow-serum-50ml " +
  "axis-y-dark-spot-correcting-glow-toner-125ml axis-y-mask-now-glow-later-duo-set " +
  "axis-y-sunday-morning-refreshing-cleansing-foam-120ml axis-y-the-mini-glow-set axis-y-the-mini-glow-trio-set " +
  "axis-y-vegan-collagen-eye-serum-10ml axis-y-vita-glow-lip-oil-dreamy-olive-45g " +
  "beauty-of-joeson-glow-serum-propolis-niacinamide-30ml beauty-of-joseon-relief-sun-aqua-fresh-rice-b5-50ml " +
  "beauty-of-joseon-relief-sun-rice-probiotics-50ml beauty-of-joseon-revive-eye-serum-ginseng-retinal-30ml " +
  "cilimax-the-vita-a-retinal-shot-tightening-booster cilimax-the-vita-a-retinol-shot-tightening-serum " +
  "comfort-cleansing-duo cosrx-advanced-snail-92-all-in-one-cream-50g " +
  "cosrx-advanced-snail-96-mucin-power-essence cosrx-advanced-snail-mucin-gel-cleanser " +
  "cosrx-advanced-snail-peptide-eye-cream-25ml cosrx-advanced-snail-radiance-dual-essence " +
  "cosrx-low-ph-good-morning-gel-cleanser cosrx-low-ph-goodnight-soft-peeling-gel-120ml " +
  "dralthea-147-barrier-sensitive-skin-cream-moisturizer dralthea-345-relief-cream-moisturizer " +
  "dralthea-pure-grinding-cleansing-balm-50ml dralthea-vitamin-c-boosting-serum-renewed-30ml " +
  "drmelaxin-bp-spicule-plumping-lip-shot-mild drmelaxin-cemenrete-cyano-pink-spicule-cream " +
  "drmelaxin-cemenrete-cyano-pink-spicule-serum drmelaxin-eyephalt-eyebag-cream " +
  "eqqualberry-aloe-pdrn-calming-serum eqqualberry-bakuchiol-plumping-serum eqqualberry-hyaltoin-flooding-serum " +
  "eqqualberry-nad-peptide-boosting-serum eqqualberry-vitamin-illuminating-serum " +
  "haruharu-wonder-black-rice-hyaluronic-toner-150ml " +
  "haruharu-wonder-black-rice-moisture-55-soft-cleansing-gel-100ml " +
  "haruharu-wonder-moisture-airyfit-daily-sunscreen-spf50pa-unscented " +
  "haruharu-wonder-moisture-cleansing-oil-150ml i-am-sorry-for-my-skin-brightening-hydrogel-eye-patch-60ea " +
  "i-am-sorry-for-my-skin-green-mud-mask-soothing-18g i-am-sorry-for-my-skin-jelly-mask-brightening-33ml " +
  "i-am-sorry-for-my-skin-jelly-mask-relaxing-33ml i-am-sorry-for-my-skin-ph55-jelly-mask-moisture-mask-33ml " +
  "i-am-sorry-for-my-skin-ph55-jelly-mask-purifying-33ml i-am-sorry-for-my-skin-ph55-jelly-mask-soothing-33ml " +
  "i-am-sorry-for-my-skin-real-mugwort-calming-mask-23ml im-sorry-for-my-skin-honey-beam-ampoule-30-ml " +
  "im-sorry-for-my-skin-jelly-mask-33ml-soothing-hydration isntree-hyaluronic-acid-aqua-gel-cream-100ml " +
  "isntree-hyaluronic-acid-watery-sun-gel-spf50-pa-50ml isntree-onion-newpair-cleansing-foam-150ml " +
  "ksecret-seoul-1988-sun-pine-tree-ceramide-50ml la-vie-jad-acne-clarity-set-30ml-30g " +
  "la-vie-jad-clarifying-tea-tree-serum-30ml la-vie-jad-deep-cleansing-duo-set " +
  "la-vie-jad-fazee3a-niacinamide-repair-cream-30g la-vie-jad-ghamza-eye-care-cream-15g " +
  "la-vie-jad-lateefeh-gentle-cleanser la-vie-jad-leefeh-gentle-foam-cleanser-120ml " +
  "la-vie-jad-muneera-glow-activating-face-cream la-vie-jad-sernaue-hyaluronic-glow-serum-30ml " +
  "la-vie-jad-shamsiye-spf-50-pa-daily-protective-face-lotion-50ml " +
  "la-vie-jad-sifiyye-purifying-oil-cleanser-120ml la-vie-jad-skin-refiner-anti-blemish-cream-30g " +
  "la-vie-jad-ta2iye-spf-30-padaily-protective-face-lotion-50ml laneige-lip-sleeping-mask-ex-3g " +
  "medicube-pdrn-pink-collagen-capsule-cream-55g medicube-zero-foam-cleanser " +
  "medicube-zero-pore-blackhead-deep-cleansing-oil nasma-hydrating-face-mist " +
  "numbuzin-no9-nad-retinol-volumetox-eye-cream sabaa-al-layl-peptide-night-serum " +
  "skin-1004-centella-ampoule-foam-125-ml skin-1004-centella-light-cleansing-oil-200ml " +
  "skin-1004-centella-tone-brightening-capsule-ampoule-serum-100ml " +
  "skin-1004-madagascar-centella-ampoule-serum-100ml skin-1004-madagascar-centella-travel-kit-5pcs-full-rouine " +
  "skin1004-centella-ampoule-kit-4pcs skin1004-centella-hyalu-cica-water-fit-sun-serum-50ml " +
  "skin1004-centella-toning-toner-210ml skin1004-double-cleansing-duo skin1004-hyalu-cica-hydrating-mask-23ml " +
  "skin1004-madagascar-centella-cream-75ml skin1004-madagascar-centella-mask-sheet " +
  "skin1004-poremizing-quick-clay-stick-mask skin1004-probio-cica-bakuchiol-eye-cream " +
  "skin1004-probio-cica-nourishing-mask-23ml skin1004-tea-trica-relaxing-mask-23ml " +
  "some-by-mi-miracle-starter-kit-4-pcs some-by-mi-miracle-toner-150ml"

export const CUTOUTS: ReadonlySet<string> = new Set(LIST.split(/\s+/).filter(Boolean))
