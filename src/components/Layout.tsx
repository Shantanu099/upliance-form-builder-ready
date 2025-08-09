import React from 'react';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            upliance.ai — Form Builder
          </Typography>
          <Button color="inherit" component={RouterLink} to="/create">Create</Button>
          <Button color="inherit" component={RouterLink} to="/preview">Preview</Button>
          <Button color="inherit" component={RouterLink} to="/myforms">My Forms</Button>
        </Toolbar>
      </AppBar>
      <div style={{ padding: 16 }}>{children}</div>
    </>
  );
};

export default Layout;
