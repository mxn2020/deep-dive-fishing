import dive from "../../config/dive.json";
import fish from "../../config/fish.json";
import hazards from "../../config/hazards.json";
import palette from "../../config/palette.json";
import shop from "../../config/shop.json";
import texts from "../../config/texts_en.json";

/** Wide screens get a landscape window onto a wider sea with proportionally more fish and jellies; the economy file holds the numbers. */
const wide = typeof window !== "undefined" && window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.2;
const crowd = wide ? shop.wide.crowd : 1;

export const config = {
  dive: wide ? { ...dive, width: shop.wide.width, height: shop.wide.height } : dive,
  fish: { kinds: fish.kinds.map((k) => ({ ...k, count: k.count * crowd })) },
  hazards: { jelly: { ...hazards.jelly, count: hazards.jelly.count * crowd } },
  palette,
  shop,
  texts,
};
