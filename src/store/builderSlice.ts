import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FormField } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface BuilderState {
  fields: FormField[];
}

const initialState: BuilderState = {
  fields: []
};

const builderSlice = createSlice({
  name: 'builder',
  initialState,
  reducers: {
    addField(state, action: PayloadAction<{ type: FormField['type'] }>) {
      const id = uuidv4();
      const type = action.payload.type;
      const newField: FormField = {
        id,
        type,
        label: `${type} field`,
        required: false,
        defaultValue: type === 'checkbox' ? false : '',
        validation: {},
        options: type === 'select' || type === 'radio' ? ['Option 1', 'Option 2'] : undefined,
        isDerived: false,
        parents: [],
        formula: ''
      };
      state.fields.push(newField);
    },
    updateField(state, action: PayloadAction<{ id: string; patch: Partial<FormField> }>) {
      const idx = state.fields.findIndex((f) => f.id === action.payload.id);
      if (idx >= 0) {
        state.fields[idx] = { ...state.fields[idx], ...action.payload.patch };
      }
    },
    removeField(state, action: PayloadAction<string>) {
      state.fields = state.fields.filter((f) => f.id !== action.payload);
    },
    moveField(state, action: PayloadAction<{ from: number; to: number }>) {
      const { from, to } = action.payload;
      if (from < 0 || from >= state.fields.length || to < 0 || to >= state.fields.length) return;
      const arr = state.fields;
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
    },
    setFields(state, action: PayloadAction<FormField[]>) {
      state.fields = action.payload;
    },
    reset(state) {
      state.fields = [];
    }
  }
});

export const { addField, updateField, removeField, moveField, setFields, reset } = builderSlice.actions;
export default builderSlice.reducer;
