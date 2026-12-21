import { createId } from './id.js';

export async function searchFoods(query) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&json=1&page_size=25&fields=id,product_name,brands,nutriments`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Search failed');
  const data = await res.json();

  return (data.products || [])
    .filter(p =>
      p.product_name &&
      p.nutriments?.['energy-kcal_100g'] != null
    )
    .map(p => ({
      id: p.id || createId(),
      name: p.product_name.trim(),
      brand: p.brands ? p.brands.split(',')[0].trim() : null,
      caloriesPer100g: Math.round(p.nutriments['energy-kcal_100g']),
      proteinPer100g: parseFloat((p.nutriments['proteins_100g'] || 0).toFixed(1)),
      carbsPer100g: parseFloat((p.nutriments['carbohydrates_100g'] || 0).toFixed(1)),
      fatPer100g: parseFloat((p.nutriments['fat_100g'] || 0).toFixed(1)),
      fiberPer100g: parseFloat((p.nutriments['fiber_100g'] || 0).toFixed(1)),
      source: 'search',
    }));
}
