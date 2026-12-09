import { createContext, useCallback, useContext, useState } from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

const NotifyContext = createContext(() => {});

/** Toast messages: const notify = useNotify(); notify('Saved'); notify('Oops', 'error'); */
export function NotifyProvider({ children }) {
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success', key: 0 });

    const notify = useCallback((message, severity = 'success') => {
        setToast({ open: true, message, severity, key: Date.now() });
    }, []);

    const close = (_event, reason) => {
        if (reason !== 'clickaway') setToast((t) => ({ ...t, open: false }));
    };

    return (
        <NotifyContext.Provider value={notify}>
            {children}
            <Snackbar key={toast.key} open={toast.open} autoHideDuration={4000} onClose={close}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={close} severity={toast.severity} variant="filled" sx={{ width: '100%', boxShadow: 6 }}>
                    {toast.message}
                </Alert>
            </Snackbar>
        </NotifyContext.Provider>
    );
}

export const useNotify = () => useContext(NotifyContext);
