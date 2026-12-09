import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

const ConfirmContext = createContext(async () => false);

/** const confirm = useConfirm(); if (await confirm({ title, message, confirmText })) { ... } */
export function ConfirmProvider({ children }) {
    const [options, setOptions] = useState(null);
    const resolver = useRef(null);

    const confirm = useCallback((opts) => new Promise((resolve) => {
        resolver.current = resolve;
        setOptions(opts);
    }), []);

    const answer = (value) => {
        resolver.current?.(value);
        setOptions(null);
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            <Dialog open={Boolean(options)} onClose={() => answer(false)} maxWidth="xs" fullWidth>
                <DialogTitle>{options?.title ?? 'Are you sure?'}</DialogTitle>
                {options?.message && (
                    <DialogContent>
                        <DialogContentText>{options.message}</DialogContentText>
                    </DialogContent>
                )}
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => answer(false)} color="inherit">Cancel</Button>
                    <Button onClick={() => answer(true)} variant="contained" color={options?.danger === false ? 'primary' : 'error'} autoFocus>
                        {options?.confirmText ?? 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </ConfirmContext.Provider>
    );
}

export const useConfirm = () => useContext(ConfirmContext);
