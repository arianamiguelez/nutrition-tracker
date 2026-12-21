import { createId } from './id.js';

const SEARCH_URL = 'https://search.openfoodfacts.org/search';

// The search service reads punctuation and AND/OR/NOT as query commands and
// rejects ones it can't parse ("milk: 2%"), so reduce the text to plain words.
function toPlainWords(query) {
  return query.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().toLowerCase();
}

// Brands arrive as ["xx:Chiquita"], where the prefix is a language code.
function firstBrand(brands) {
  const brand = brands?.[0]?.replace(/^[a-z]{2}:/, '').trim();
  return brand || null;
}

export async function searchFoods(query) {
  const words = toPlainWords(query);
  if (!words) return [];

  const params = new URLSearchParams({
    q: words,
    langs: 'en,es',
    page_size: '50',
    fields: 'code,product_name,brands,nutriments',
  });

  let res;
  try {
    res = await fetch(`${SEARCH_URL}?${params}`);
  } catch {
    throw new Error('Could not reach the food database. Check your connection and try again.');
  }
  if (!res.ok) {
    throw new Error('The food database is busy or unavailable. Wait a minute and try again.');
  }
  const data = await res.json();

  return (data.hits || [])
    .filter(p =>
      p.product_name &&
      p.nutriments?.['energy-kcal_100g'] != null
    )
    .map(p => ({
      id: p.code || createId(),
      name: p.product_name.trim(),
      brand: firstBrand(p.brands),
      caloriesPer100g: Math.round(p.nutriments['energy-kcal_100g']),
      proteinPer100g: parseFloat((p.nutriments['proteins_100g'] || 0).toFixed(1)),
      carbsPer100g: parseFloat((p.nutriments['carbohydrates_100g'] || 0).toFixed(1)),
      fatPer100g: parseFloat((p.nutriments['fat_100g'] || 0).toFixed(1)),
      fiberPer100g: parseFloat((p.nutriments['fiber_100g'] || 0).toFixed(1)),
      source: 'search',
    }));
}
