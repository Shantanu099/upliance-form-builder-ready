export type FieldType =
  | 'text'
  | 'number'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'derived';

export interface ValidationRules {
  notEmpty?: boolean;
  minLength?: number | null;
  maxLength?: number | null;
  email?: boolean;
  password?: boolean; // custom rule
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required?: boolean;
  defaultValue?: any;
  validation?: ValidationRules;
  options?: string[]; // for select/radio/checkbox
  isDerived?: boolean;
  parents?: string[]; // parent field ids
  formula?: string; // expression using placeholders like {{<fieldId>}}
}

export interface FormSchema {
  id: string;
  name: string;
  createdAt: string; // ISO
  fields: FormField[];
}
