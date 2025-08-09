import React from 'react';
import { getAllForms, deleteForm } from '../utils/localStorage';
import { Box, List, ListItem, ListItemText, IconButton, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setFields } from '../store/builderSlice';

export default function MyFormsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const forms = getAllForms();

  function handleView(id: string) {
    navigate(`/preview/${id}`);
  }

  function handleEdit(id: string) {
    const f = getAllForms().find(x => x.id === id);
    if (!f) return;
    dispatch(setFields(f.fields));
    navigate('/create');
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this form?')) return;
    deleteForm(id);
    window.location.reload(); // quick way to refresh list
  }

  return (
    <Box>
      <Typography variant="h5" mb={2}>My Saved Forms</Typography>
      <List>
        {forms.length === 0 && <Typography>No saved forms</Typography>}
        {forms.map(form => (
          <ListItem key={form.id} secondaryAction={
            <>
              <IconButton onClick={()=>handleView(form.id)}><VisibilityIcon /></IconButton>
              <IconButton onClick={()=>handleEdit(form.id)}><EditIcon /></IconButton>
              <IconButton onClick={()=>handleDelete(form.id)}><DeleteIcon /></IconButton>
            </>
          }>
            <ListItemText primary={form.name} secondary={new Date(form.createdAt).toLocaleString()} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
