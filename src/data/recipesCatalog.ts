import { MealPlan, Recipe } from '../types';
import type { Dish } from '../components/ui/dish-orbit-carousel';
import { COUNTRY_SECTIONS } from './regionalCatalog';

export const REGIONAL_SHOWCASE_DISHES: Dish[] = COUNTRY_SECTIONS.map((section) => {
  const signature = section.dishes[0];
  return {
    recipeId: signature.id,
    countryId: section.id,
    region: section.country,
    eyebrow: `${section.country} · Most Famous Dish`,
    title: signature.heroTitle,
    subtitle: signature.heroSubtitle,
    label: section.country,
    image: signature.image,
    svgVariant: signature.svgVariant,
    alt: `${section.country} signature dish: ${signature.name}`,
    rating: 4.9,
    chef: signature.chefName,
    kitchen: section.eyebrow,
    description: signature.tastingNote,
    likes: 340,
    ingredients: signature.ingredients.map((ing) => ing.name),
    accent: section.accent,
  };
});

const REGIONAL_RECIPES: Recipe[] = COUNTRY_SECTIONS.flatMap((section) =>
  section.dishes.map((dish) => ({
    _id: dish.id,
    name: dish.name,
    description: dish.description,
    image: dish.image,
    svgVariant: dish.svgVariant,
    country: section.country,
    category: dish.category,
    prepTime: dish.prepTime,
    cookTime: dish.cookTime,
    servings: dish.servings,
    ingredients: dish.ingredients,
    steps: dish.steps,
    tags: Array.from(new Set([section.country, section.tag, ...dish.tags])),
    price: dish.price,
  }))
);

export const CURATED_RECIPES: Recipe[] = REGIONAL_RECIPES;

export const DEFAULT_MEAL_PLANS: MealPlan[] = [
  { day: 'Monday', breakfast: 'rec_ind_3', lunch: 'rec_pol_1', dinner: 'rec_ita_1' },
  { day: 'Tuesday', breakfast: 'rec_mex_3', lunch: 'rec_usa_1', dinner: 'rec_tha_1' },
  { day: 'Wednesday', breakfast: 'rec_ind_3', lunch: 'rec_jpn_2', dinner: 'rec_ind_1' },
  { day: 'Thursday', breakfast: 'rec_esp_2', lunch: 'rec_pol_1', dinner: 'rec_esp_1' },
  { day: 'Friday', breakfast: 'rec_jpn_5', lunch: 'rec_usa_1', dinner: 'rec_fra_1' },
  { day: 'Saturday', breakfast: 'rec_ind_3', lunch: 'rec_jpn_2', dinner: 'rec_mex_1' },
  { day: 'Sunday', breakfast: 'rec_mex_3', lunch: 'rec_gbr_2', dinner: 'rec_gbr_1' },
];
