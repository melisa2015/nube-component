import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Slider } from '@/pages';

const Router: React.FC = () => (
  <Routes>
    <Route path="/" element={<Slider />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default Router;
