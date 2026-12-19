import type { Recipe } from '../types';

export type AppTab = 'recipes' | 'countries' | 'planner' | 'nutricare' | 'shopping';

export const TAB_SEO_META: Record<AppTab, { title: string; description: string }> = {
  recipes: {
    title: 'CookBook – Global Recipes, Meal Planner & NutriCare',
    description:
      'Explore 60 iconic world recipes across 10 culinary regions, plan balanced weekly meals, estimate grocery costs in 7 currencies, and analyze nutrition with CookBook.',
  },
  countries: {
    title: 'Country Galleries – CookBook Global Culinary Atlas',
    description:
      'Browse regional signature dishes from 10 world kitchens with interactive dish galleries, tasting notes, and full home-cooking recipes.',
  },
  planner: {
    title: 'Weekly Meal Planner – CookBook',
    description:
      'Organize breakfast, lunch, and dinner across a calm 7-day meal schedule that automatically consolidates into your CookBook grocery list.',
  },
  shopping: {
    title: 'Smart Grocery Estimator – CookBook',
    description:
      'Turn weekly meal plans into one consolidated pantry list with live multi-currency pricing across USD, EUR, GBP, JPY, INR, CAD, and AUD.',
  },
  nutricare: {
    title: 'NutriCare Nutrition Analyzer – CookBook',
    description:
      'Inspect calories, macros, vitamins, minerals, and a 0–100 health score for any meal or ingredient, with tailored wholesome swaps.',
  },
};

function upsertMeta(attrName: 'name' | 'property', key: string, content: string): void {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

export function applyTabSeo(tab: AppTab): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const meta = TAB_SEO_META[tab];
  const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);

  let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.href = canonicalUrl;
}

export function injectRecipeJsonLd(recipe: Recipe): () => void {
  if (typeof document === 'undefined') return () => {};

  const scriptId = 'cookbook-active-recipe-jsonld';
  document.getElementById(scriptId)?.remove();

  const absImage =
    recipe.image && recipe.image.startsWith('/')
      ? `${window.location.origin}${recipe.image}`
      : recipe.image;

  const totalMins = Math.max(0, (recipe.prepTime || 0) + (recipe.cookTime || 0));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.name,
    description: recipe.description,
    image: absImage ? [absImage] : undefined,
    recipeCategory: recipe.category,
    recipeCuisine: recipe.country || 'International',
    keywords: recipe.tags.join(', '),
    prepTime: `PT${Math.max(0, recipe.prepTime || 0)}M`,
    cookTime: `PT${Math.max(0, recipe.cookTime || 0)}M`,
    totalTime: `PT${totalMins}M`,
    recipeYield: `${recipe.servings} servings`,
    recipeIngredient: recipe.ingredients.map((i) => `${i.amount} ${i.unit} ${i.name}`.trim()),
    recipeInstructions: recipe.steps.map((text, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      text,
    })),
  };

  const script = document.createElement('script');
  script.id = scriptId;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(jsonLd);
  document.head.appendChild(script);

  return () => {
    document.getElementById(scriptId)?.remove();
  };
}
