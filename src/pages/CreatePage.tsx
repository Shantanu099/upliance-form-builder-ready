import React, { useState } from 'react';
import {
  Box, Button, TextField, Checkbox, FormControlLabel, Typography, Accordion, AccordionSummary, AccordionDetails,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, List, ListItem, Divider, Autocomplete
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { addField, updateField, removeField, moveField, reset } from '../store/builderSlice';
import { FormField } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { saveForm } from '../utils/localStorage';

export default function CreatePage() {
  const fields = useSelector((s: RootState) => s.builder.fields);
  const dispatch = useDispatch();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');

  const allTypes = ['text','number','textarea','select','radio','checkbox','date','derived'] as const;

  function handleAdd(type: FormField['type']) {
    dispatch(addField({ type }));
    setAddDialogOpen(false);
  }

  function handleUpdate(id: string, patch: Partial<FormField>) {
    dispatch(updateField({ id, patch }));
  }

  function handleRemove(id: string) {
    dispatch(removeField(id));
  }

  function move(index: number, delta: number) {
    const to = index + delta;
    if (to < 0 || to >= fields.length) return;
    dispatch(moveField({ from: index, to }));
  }

  function doSave() {
    if (!formName.trim()) return alert('Please enter form name');
    const schema = {
      id: uuidv4(),
      name: formName,
      createdAt: new Date().toISOString(),
      fields
    };
    saveForm(schema);
    setSaveDialogOpen(false);
    setFormName('');
    dispatch(reset());
    alert('Form saved to localStorage — Open My Forms to view.');
  }

  return (
    <Box>
      <Box display="flex" gap={2} alignItems="center" mb={2}>
        <Typography variant="h5">Form Builder</Typography>
        <Button startIcon={<AddIcon />} variant="contained" onClick={() => setAddDialogOpen(true)}>Add Field</Button>
        <Button startIcon={<SaveIcon />} color="success" variant="outlined" onClick={() => setSaveDialogOpen(true)}>Save Form</Button>
      </Box>

      <List>
        {fields.map((f, idx) => (
          <React.Fragment key={f.id}>
            <ListItem>
              <Accordion style={{ width: '100%' }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="subtitle1">{f.label || f.type}</Typography>
                      <Typography variant="caption">{f.type}{f.isDerived ? ' • derived' : ''}</Typography>
                    </Box>
                    <Box>
                      <IconButton onClick={() => move(idx, -1)}><ArrowUpwardIcon /></IconButton>
                      <IconButton onClick={() => move(idx, 1)}><ArrowDownwardIcon /></IconButton>
                      <IconButton onClick={() => handleRemove(f.id)}><DeleteIcon/></IconButton>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                    <TextField label="Label" value={f.label} onChange={(e)=>handleUpdate(f.id,{ label: e.target.value })} />
                    <FormControlLabel control={<Checkbox checked={!!f.required} onChange={(e)=>handleUpdate(f.id,{ required: e.target.checked })} />} label="Required" />
                    <TextField label="Default value" value={f.defaultValue ?? ''} onChange={(e)=>handleUpdate(f.id,{ defaultValue: e.target.value })} />
                    {(f.type === 'select' || f.type === 'radio') && (
                      <TextField
                        label="Options (comma separated)"
                        value={(f.options || []).join(',')}
                        onChange={(e)=>handleUpdate(f.id,{ options: e.target.value.split(',').map(s=>s.trim()).filter(Boolean) })}
                      />
                    )}
                    <Box gridColumn="1 / -1">
                      <Typography variant="subtitle2">Validations</Typography>
                      <Box display="flex" gap={1} alignItems="center" flexWrap="wrap">
                        <FormControlLabel control={<Checkbox checked={!!f.validation?.notEmpty} onChange={(e)=>handleUpdate(f.id,{ validation: { ...(f.validation||{}), notEmpty: e.target.checked } })} />} label="Not empty" />
                        <TextField type="number" label="Min length" value={f.validation?.minLength ?? ''} onChange={(e)=>handleUpdate(f.id,{ validation: { ...(f.validation||{}), minLength: e.target.value ? Number(e.target.value) : null } })} />
                        <TextField type="number" label="Max length" value={f.validation?.maxLength ?? ''} onChange={(e)=>handleUpdate(f.id,{ validation: { ...(f.validation||{}), maxLength: e.target.value ? Number(e.target.value) : null } })} />
                        <FormControlLabel control={<Checkbox checked={!!f.validation?.email} onChange={(e)=>handleUpdate(f.id,{ validation: { ...(f.validation||{}), email: e.target.checked } })} />} label="Email" />
                        <FormControlLabel control={<Checkbox checked={!!f.validation?.password} onChange={(e)=>handleUpdate(f.id,{ validation: { ...(f.validation||{}), password: e.target.checked } })} />} label="Password rule (min 8 + number)" />
                      </Box>
                    </Box>

                    <Box gridColumn="1 / -1" mt={1}>
                      <FormControlLabel control={<Checkbox checked={!!f.isDerived} onChange={(e)=>handleUpdate(f.id,{ isDerived: e.target.checked, parents: e.target.checked ? (f.parents || []) : [], formula: e.target.checked ? (f.formula || '') : '' })} />} label="Derived Field (computed)" />
                      {f.isDerived && (
                        <Box mt={1}>
                          <Typography variant="body2">Select parent fields</Typography>
                          <Autocomplete
                            multiple
                            options={(fields.filter(ff => ff.id !== f.id))}
                            getOptionLabel={(op)=>`${op.label} (${op.type})`}
                            value={(f.parents || []).map(pId => fields.find(ff=>ff.id===pId)!).filter(Boolean)}
                            onChange={(_, newVals) => handleUpdate(f.id, { parents: newVals.map(n=>n.id) })}
                            renderInput={(params) => <TextField {...params} placeholder="parents" />}
                          />
                          <Typography variant="body2" sx={{mt:1}}>
  Formula (use placeholders like <code>{'{{fieldId}}'}</code>). Example:{" "}
  <code>{"Math.floor((new Date() - new Date({{dob}}))/(365.25*24*60*60*1000))"}</code>
</Typography>

                          <TextField fullWidth value={f.formula || ''} onChange={(e)=>handleUpdate(f.id,{ formula: e.target.value })} />
                        </Box>
                      )}
                    </Box>

                  </Box>
                </AccordionDetails>
              </Accordion>
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>

      <Dialog open={addDialogOpen} onClose={()=>setAddDialogOpen(false)}>
        <DialogTitle>Add Field</DialogTitle>
        <DialogContent>
          <Box display="grid" gap={1} mt={1}>
            {allTypes.map((t) => (
              <Button key={t} variant="outlined" onClick={()=>handleAdd(t as any)}>{t}</Button>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setAddDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={saveDialogOpen} onClose={()=>setSaveDialogOpen(false)}>
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Form name" value={formName} onChange={(e)=>setFormName(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setSaveDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={doSave}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
