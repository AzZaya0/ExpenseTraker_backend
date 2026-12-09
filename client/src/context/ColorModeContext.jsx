import { createContext, useContext, useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import useMediaQuery from '@mui/material/useMediaQuery';
import { createAppTheme } from '../theme.js';

const KEY = 'expense-tracker-color-mode';
const ColorModeContext = createContext({ mode: 'light', toggle: () => {} });

/** Light / dark theme. Follows the system setting until the user picks one. */
export function ColorModeProvider({ children }) {
    const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
    const [chosen, setChosen] = useState(() => localStorage.getItem(KEY));
    const mode = chosen ?? (prefersDark ? 'dark' : 'light');

    const value = useMemo(() => ({
        mode,
        toggle: () => {
            const next = mode === 'dark' ? 'light' : 'dark';
            localStorage.setItem(KEY, next);
            setChosen(next);
        },
    }), [mode]);

    const theme = useMemo(() => createAppTheme(mode), [mode]);

    return (
        <ColorModeContext.Provider value={value}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ColorModeContext.Provider>
    );
}

export const useColorMode = () => useContext(ColorModeContext);
