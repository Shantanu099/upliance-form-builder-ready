import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CreatePage from './pages/CreatePage';
import PreviewPage from './pages/PreviewPage';
import MyFormsPage from './pages/MyFormsPage';
import Layout from './components/Layout';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/create" replace />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/preview/:id" element={<PreviewPage />} />
        <Route path="/myforms" element={<MyFormsPage />} />
      </Routes>
    </Layout>
  );
}
