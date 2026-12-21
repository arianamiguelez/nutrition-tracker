import { createId } from './id.js';

export async function readNutritionLabel(base64Data, mimeType, apiKey) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mimeType, data: base64Data }
          },
          {
            type: 'text',
            text: `This is a nutrition facts label. Extract the nutritional information and return ONLY a valid JSON object with these exact fields:
{
  "name": "product name if visible on the label, or null",
  "caloriesPer100g": <number>,
  "proteinPer100g": <number>,
  "carbsPer100g": <number>,
  "fatPer100g": <number>,
  "fiberPer100g": <number>
}

If the label shows values per serving (not per 100g), convert them:
- Find the serving size in grams
- Divide each value by serving grams, then multiply by 100

Return ONLY the JSON object. No explanation, no markdown, just the JSON.`
          }
        ]
      }]
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  const text = data.content?.[0]?.text?.trim() || '';
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Could not parse nutrition data from response');

  const parsed = JSON.parse(match[0]);

  return {
    id: createId(),
    name: parsed.name || 'Scanned Food',
    brand: null,
    caloriesPer100g: Math.round(Number(parsed.caloriesPer100g) || 0),
    proteinPer100g: parseFloat((Number(parsed.proteinPer100g) || 0).toFixed(1)),
    carbsPer100g: parseFloat((Number(parsed.carbsPer100g) || 0).toFixed(1)),
    fatPer100g: parseFloat((Number(parsed.fatPer100g) || 0).toFixed(1)),
    fiberPer100g: parseFloat((Number(parsed.fiberPer100g) || 0).toFixed(1)),
    source: 'scan',
  };
}

export function imageFileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      const base64 = result.split(',')[1];
      resolve({ base64, mimeType: file.type || 'image/jpeg' });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
