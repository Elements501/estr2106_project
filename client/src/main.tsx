/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Client entry point: mounts the React app with its context providers.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { RouterProvider } from './router';
import { AuthProvider } from './state/auth';
import { DataProvider } from './state/data';
import { ThemeProvider } from './state/theme';
import { ToastProvider } from './state/toast';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <RouterProvider>
          <AuthProvider>
            <DataProvider>
              <App />
            </DataProvider>
          </AuthProvider>
        </RouterProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>
);
