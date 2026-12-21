import { createId } from './id.js';

const orNull = type => ({ anyOf: [{ type }, { type: 'null' }] });

const LABEL_SCHEMA = {
  type: 'object',
  properties: {
    name: orNull('string'),
    caloriesPer100g: orNull('number'),
    proteinPer100g: orNull('number'),
    carbsPer100g: orNull('number'),
    fatPer100g: orNull('number'),
    fiberPer100g: orNull('number'),
  },
  required: ['name', 'caloriesPer100g', 'proteinPer100g', 'carbsPer100g', 'fatPer100g', 'fiberPer100g'],
  additionalProperties: false,
};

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
      model: 'claude-sonnet-5-6',
      // Leaves room for the model's thinking, which counts towards this limit.
      max_tokens: 16000,
      output_config: {
        effort: 'medium',
        format: { type: 'json_schema', schema: LABEL_SCHEMA },
      },
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mimeType, data: base64Data }
          },
          {
            type: 'text',
            text: `This is a nutrition facts label. Extract the product name and the nutritional values per 100g.

If the label only shows values per serving, convert them: find the serving size in grams, divide each value by it, then multiply by 100.

Use null for the name if it isn't visible, and null for any value you can't read or work out from the label. Don't estimate.`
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
  // Thinking blocks can come before the answer, so find the text block by type.
  const text = data.content?.find(block => block.type === 'text')?.text;
  if (data.stop_reason !== 'end_turn' || !text) {
    throw new Error('Could not read the label. Try again or enter the values below.');
  }

  const parsed = JSON.parse(text);
  if (parsed.caloriesPer100g == null) {
    throw new Error("Could not find the calories on this label. Retake the photo or enter the values below.");
  }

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
