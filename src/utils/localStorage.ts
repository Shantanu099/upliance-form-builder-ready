import { FormSchema } from '../types';

const KEY = 'upliance_forms_v1';

export function getAllForms(): FormSchema[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveForm(schema: FormSchema) {
  const arr = getAllForms();
  const idx = arr.findIndex((f) => f.id === schema.id);
  if (idx >= 0) arr[idx] = schema;
  else arr.push(schema);
  localStorage.setItem(KEY, JSON.stringify(arr));
}

export function getForm(id: string): FormSchema | undefined {
  return getAllForms().find((f) => f.id === id);
}

export function deleteForm(id: string) {
  const arr = getAllForms().filter((f) => f.id !== id);
  localStorage.setItem(KEY, JSON.stringify(arr));
}
