import imgIndianButterChicken from "../assets/images/dish_indian_butter_chicken_1796924371161.jpg";
import imgIndianBiryani from "../assets/images/dish_indian_biryani_1797312956269.jpg";
import imgMasalaDosa from "../assets/images/dish_masala_dosa_1796926625192.jpg";
import imgIndianPalakPaneer from "../assets/images/dish_indian_palak_paneer_1797314857389.jpg";
import imgIndianCholeBhature from "../assets/images/dish_indian_chole_bhature_1797314856404.jpg";
import imgIndianPaneerTikka from "../assets/images/dish_indian_paneer_tikka_1797314856788.jpg";

import imgItalianTagliatelle from "../assets/images/dish_italian_tagliatelle_1796924371576.jpg";
import imgItalianMargherita from "../assets/images/dish_italian_margherita_1797312956299.jpg";
import imgArtisanDessert from "../assets/images/dish_artisan_dessert_1796925711715.jpg";
import imgItalianCarbonara from "../assets/images/dish_italian_carbonara_1797314857808.jpg";
import imgItalianRisotto from "../assets/images/dish_italian_risotto_1797314857966.jpg";
import imgItalianPestoGnocchi from "../assets/images/dish_italian_pesto_gnocchi_1797314857632.jpg";

import imgBritishRoast from "../assets/images/dish_british_roast_1796924374359.jpg";
import imgFishChips from "../assets/images/dish_fish_chips_1796926625623.jpg";
import imgBritishFullEnglish from "../assets/images/dish_british_full_english_1797312956557.jpg";
import imgAmericanSmokehouse from "../assets/images/dish_american_smokehouse_1796924373570.jpg";
import imgBbqRibs from "../assets/images/dish_bbq_ribs_1796926623671.jpg";
import imgAmericanLobsterRoll from "../assets/images/dish_american_lobster_roll_1797312957160.jpg";
import imgSpanishPaella from "../assets/images/dish_spanish_paella_1796924372875.jpg";
import imgSpanishPatatasBravas from "../assets/images/dish_spanish_patatas_bravas_1796927371346.jpg";
import imgSpanishChurros from "../assets/images/dish_spanish_churros_1796926625022.jpg";
import imgPolishPierogi from "../assets/images/dish_polish_pierogi_1796924374325.jpg";
import imgPolishSchabowy from "../assets/images/dish_polish_schabowy_1797312957325.jpg";
import imgPolishPaczki from "../assets/images/dish_polish_paczki_1796927369626.jpg";
import imgJapanRamen from "../assets/images/dish_japan_ramen_1796925710781.jpg";
import imgSushiPlatter from "../assets/images/dish_sushi_platter_1796925712296.jpg";
import imgJapanTakoyaki from "../assets/images/dish_japan_takoyaki_1796927371092.jpg";
import imgMexicoTacos from "../assets/images/dish_mexico_tacos_1796925710622.jpg";
import imgMexicoMolePoblano from "../assets/images/dish_mexico_mole_poblano_1797312957924.jpg";
import imgMexicoElote from "../assets/images/dish_mexico_elote_1796927369236.jpg";
import imgFrenchCoq from "../assets/images/dish_french_coq_1796925711996.jpg";
import imgFrenchRatatouille from "../assets/images/dish_french_ratatouille_1796926626065.jpg";
import imgFrenchCremeBrulee from "../assets/images/dish_france_creme_brulee_1796927368998.jpg";
import imgThaiPadthai from "../assets/images/dish_thai_padthai_1796925711771.jpg";
import imgThaiGreenCurry from "../assets/images/dish_thai_greencurry_1796926626364.jpg";
import imgThaiMangoRice from "../assets/images/dish_thailand_mango_rice_1796927371713.jpg";

export const DEFAULT_DISH_IMAGE = imgItalianTagliatelle;

export const DISH_IMAGE_BY_VARIANT: Record<string, string> = {
  // India
  "indian-butter-chicken": imgIndianButterChicken,
  "indian-biryani": imgIndianBiryani,
  "indian-masala-dosa": imgMasalaDosa,
  "indian-palak-paneer": imgIndianPalakPaneer,
  "indian-chole-bhature": imgIndianCholeBhature,
  "indian-paneer-tikka": imgIndianPaneerTikka,

  // Italy
  "italian-tagliatelle": imgItalianTagliatelle,
  "italian-margherita": imgItalianMargherita,
  "italian-carbonara": imgItalianCarbonara,
  "italian-risotto": imgItalianRisotto,
  "italian-tiramisu": imgArtisanDessert,
  "italian-gnocchi-pesto": imgItalianPestoGnocchi,

  // Britain
  "british-roast": imgBritishRoast,
  "british-fish-chips": imgFishChips,
  "british-wellington": imgBritishRoast,
  "british-full-english": imgBritishFullEnglish,
  "british-sticky-toffee": imgFrenchCremeBrulee,
  "british-shepherds-pie": imgBritishRoast,

  // United States
  "american-smash-burger": imgAmericanSmokehouse,
  "american-bbq-ribs": imgBbqRibs,
  "american-lobster-roll": imgAmericanLobsterRoll,
  "american-chicken-waffles": imgPolishSchabowy,
  "american-apple-pie": imgFrenchCremeBrulee,
  "american-clam-chowder": imgItalianRisotto,

  // Spain
  "spanish-paella": imgSpanishPaella,
  "spanish-patatas-bravas": imgSpanishPatatasBravas,
  "spanish-gambas": imgSpanishPaella,
  "spanish-tortilla": imgSpanishPatatasBravas,
  "spanish-churros": imgSpanishChurros,
  "spanish-gazpacho": imgItalianTagliatelle,

  // Poland
  "polish-pierogi": imgPolishPierogi,
  "polish-zurek": imgJapanRamen,
  "polish-schabowy": imgPolishSchabowy,
  "polish-bigos": imgFrenchCoq,
  "polish-paczki": imgPolishPaczki,
  "polish-barszcz": imgPolishPierogi,

  // Japan
  "japan-tonkotsu-ramen": imgJapanRamen,
  "japan-salmon-sushi": imgSushiPlatter,
  "japan-katsu-curry": imgPolishSchabowy,
  "japan-tempura-udon": imgJapanRamen,
  "japan-takoyaki": imgJapanTakoyaki,
  "japan-okonomiyaki": imgJapanTakoyaki,

  // Mexico
  "mexico-tacos-pastor": imgMexicoTacos,
  "mexico-mole-poblano": imgMexicoMolePoblano,
  "mexico-elote-bowl": imgMexicoElote,
  "mexico-chiles-nogada": imgMexicoMolePoblano,
  "mexico-baja-tacos": imgMexicoTacos,
  "mexico-pozole-rojo": imgMexicoMolePoblano,

  // France
  "france-coq-au-vin": imgFrenchCoq,
  "france-ratatouille": imgFrenchRatatouille,
  "france-onion-soup": imgFrenchCoq,
  "france-steak-frites": imgAmericanSmokehouse,
  "france-creme-brulee": imgFrenchCremeBrulee,
  "france-bouillabaisse": imgSpanishPaella,

  // Thailand
  "thailand-pad-thai": imgThaiPadthai,
  "thailand-green-curry": imgThaiGreenCurry,
  "thailand-tom-yum": imgJapanRamen,
  "thailand-mango-rice": imgThaiMangoRice,
  "thailand-massaman": imgIndianButterChicken,
  "thailand-som-tum": imgThaiPadthai,
};

export function hasDedicatedDishImage(variant?: string): boolean {
  if (!variant) return false;
  return Boolean(DISH_IMAGE_BY_VARIANT[variant]);
}

export function getOptionalDishImage(variant?: string): string {
  if (!variant) return DEFAULT_DISH_IMAGE;
  return DISH_IMAGE_BY_VARIANT[variant] ?? DEFAULT_DISH_IMAGE;
}

export function getDishImage(variant?: string): string {
  if (!variant) return DEFAULT_DISH_IMAGE;
  return DISH_IMAGE_BY_VARIANT[variant] ?? DEFAULT_DISH_IMAGE;
}
