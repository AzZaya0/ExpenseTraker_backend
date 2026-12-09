import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource-variable/source-serif-4';
import App from './App.jsx';
import { PERSIST_OPTIONS, queryClient } from './queryClient.js';
import { AuthProvider } from './context/AuthContext.jsx';
import { ColorModeProvider } from './context/ColorModeContext.jsx';
import { NotifyProvider } from './context/NotifyContext.jsx';
import { ConfirmProvider } from './context/ConfirmContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <PersistQueryClientProvider client={queryClient} persistOptions={PERSIST_OPTIONS}>
            <ColorModeProvider>
                <NotifyProvider>
                    <ConfirmProvider>
                        <BrowserRouter>
                            <AuthProvider>
                                <App />
                            </AuthProvider>
                        </BrowserRouter>
                    </ConfirmProvider>
                </NotifyProvider>
            </ColorModeProvider>
        </PersistQueryClientProvider>
    </React.StrictMode>,
);
