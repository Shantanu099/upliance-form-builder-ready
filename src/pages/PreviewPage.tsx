import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { useParams, useNavigate } from 'react-router-dom';
import { getForm } from '../utils/localStorage';
import { FormSchema } from '../types';
import FieldRenderer from '../components/FieldRenderer';
import { Box, Button, Typography, Paper } from '@mui/material';
import { validateValue } from '../utils/validation';

function evaluateFormula(formula: string, parents: string[], values: Record<string, any>) {
  try {
    let expr = formula;
    (parents || []).forEach(pid => {
      const val = values[pid];
      const safe = (typeof val === 'string') ? JSON.stringify(val) : String(val ?? '0');
      expr = expr.split(`{{${pid}}}`).join(safe);
    });
    if (/window|document|eval|Function|process|require/.test(expr)) return '';
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${expr})`);
    const res = fn();
    return res === undefined ? '' : res;
  } catch (e) {
    return '';
  }
}

export default function PreviewPage() {
  const params = useParams();
  const navigate = useNavigate();
  const builderFields = useSelector((s: RootState) => s.builder.fields);
  const [loadedForm, setLoadedForm] = useState<FormSchema | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string,string>>({});

  const fields = useMemo(() => {
    if (params.id) return loadedForm ? loadedForm.fields : [];
    return builderFields;
  }, [params.id, loadedForm, builderFields]);

  useEffect(()=> {
    if (params.id) {
      const f = getForm(params.id);
      if (!f) {
        alert('Form not found');
        navigate('/myforms');
      } else {
        setLoadedForm(f);
        const initial: Record<string, any> = {};
        f.fields.forEach(field => (initial[field.id] = field.defaultValue ?? (field.type === 'checkbox' ? false : '')));
        setValues(initial);
      }
    } else {
      const initial: Record<string, any> = {};
      builderFields.forEach(field => (initial[field.id] = field.defaultValue ?? (field.type === 'checkbox' ? false : '')));
      setValues(initial);
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, builderFields, params.id]);

  useEffect(()=> {
    if (!fields || fields.length === 0) return;
    const next = { ...values };
    for (let pass=0; pass<5; pass++) {
      let changed = false;
      for (const fld of fields) {
        if (fld.isDerived && fld.formula && fld.parents && fld.parents.length) {
          const result = evaluateFormula(fld.formula, fld.parents, next);
          if (next[fld.id] !== result) {
            next[fld.id] = result;
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
    setValues(next);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(values), fields.length]);

  function onChange(id: string, v: any) {
    setValues((p)=> ({ ...p, [id]: v }));
    const field = fields.find(f=>f.id===id);
    if (field) {
      const err = validateValue(field, v);
      setErrors(prev => ({ ...prev, [id]: err || '' }));
    }
  }

  function handleSubmit() {
    const errs: Record<string,string> = {};
    let hasError = false;
    for (const f of fields) {
      if (f.isDerived) continue;
      const e = validateValue(f, values[f.id]);
      if (e) {
        errs[f.id] = e;
        hasError = true;
      } else errs[f.id] = '';
    }
    setErrors(errs);
    if (!hasError) {
      alert('Form submitted (values not saved per assignment):\n' + JSON.stringify(values, null, 2));
    }
  }

  if (!fields) return <Typography>Loading...</Typography>;

  return (
    <Box maxWidth={800} margin="0 auto">
      <Typography variant="h5" mb={2}>Form Preview {loadedForm ? `— ${loadedForm.name}` : ''}</Typography>
      <Paper sx={{p:2}}>
        <Box display="grid" gap={2}>
          {fields.map(f => (
            <Box key={f.id}>
              <FieldRenderer
                field={f}
                value={values[f.id]}
                onChange={(v)=>onChange(f.id, v)}
                disabled={!!f.isDerived}
              />
              {errors[f.id] && <Typography color="error" variant="caption">{errors[f.id]}</Typography>}
            </Box>
          ))}
          <Box display="flex" gap={2} justifyContent="flex-end" mt={1}>
            <Button variant="contained" onClick={handleSubmit}>Submit</Button>
            <Button variant="outlined" onClick={()=>navigate('/create')}>Edit</Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
