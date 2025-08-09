import { FormField } from '../types';

export function validateValue(field: FormField, value: any): string | null {
  const rules = field.validation || {};
  // required / not empty
  if (field.required || rules.notEmpty) {
    const isEmpty =
      value === undefined ||
      value === null ||
      (typeof value === 'string' && value.trim() === '') ||
      (Array.isArray(value) && value.length === 0) ||
      value === false;
    if (isEmpty) return 'This field is required';
  }

  if (rules.minLength && typeof value === 'string') {
    if (value.length < rules.minLength) return `Minimum length is ${rules.minLength}`;
  }

  if (rules.maxLength && typeof value === 'string') {
    if (value.length > rules.maxLength) return `Maximum length is ${rules.maxLength}`;
  }

  if (rules.email && typeof value === 'string') {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) return 'Invalid email';
  }

  if (rules.password && typeof value === 'string') {
    if (value.length < 8 || !/\d/.test(value)) return 'Password must be min 8 chars and include a number';
  }

  return null;
}
