import React from 'react';
import { FormField } from '../types';
import { TextField, Checkbox, FormControlLabel, MenuItem, RadioGroup, Radio, FormControl, FormLabel } from '@mui/material';

interface Props {
  field: FormField;
  value: any;
  onChange: (v: any) => void;
  disabled?: boolean;
}

const FieldRenderer: React.FC<Props> = ({ field, value, onChange, disabled }) => {
  const { type, label, options } = field;

  switch (type) {
    case 'text':
    case 'number':
      return (
        <TextField
          fullWidth
          type={type === 'number' ? 'number' : 'text'}
          label={label}
          value={value ?? ''}
          onChange={(e) => onChange(type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
          disabled={disabled}
        />
      );
    case 'textarea':
      return (
        <TextField fullWidth multiline minRows={3} label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      );
    case 'select':
      return (
        <TextField select fullWidth label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          {(options || []).map((o, i) => <MenuItem key={i} value={o}>{o}</MenuItem>)}
        </TextField>
      );
    case 'radio':
      return (
        <FormControl component="fieldset">
          <FormLabel component="legend">{label}</FormLabel>
          <RadioGroup value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
            {(options || []).map((o, i) => (
              <FormControlLabel key={i} value={o} control={<Radio />} label={o} disabled={disabled} />
            ))}
          </RadioGroup>
        </FormControl>
      );
    case 'checkbox':
      return (
        <FormControlLabel control={<Checkbox checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />} label={label} disabled={disabled} />
      );
    case 'date':
      return (
        <TextField
          fullWidth
          type="date"
          label={label}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          InputLabelProps={{ shrink: true }}
          disabled={disabled}
        />
      );
    case 'derived':
      return <TextField fullWidth label={label} value={value ?? ''} InputProps={{ readOnly: true }} />;
    default:
      return null;
  }
};

export default FieldRenderer;
