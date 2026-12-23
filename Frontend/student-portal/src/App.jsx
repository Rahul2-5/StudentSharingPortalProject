import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { router } from './routes/router';
import { StackedToasts } from '@/components/lightswind/stacked-toasts';

function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
        <StackedToasts />
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
