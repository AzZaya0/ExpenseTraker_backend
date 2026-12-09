import { alpha, createTheme } from '@mui/material/styles';

const brand = {
    main: '#4F46E5', // indigo
    light: '#818CF8',
    dark: '#3730A3',
};

/** The app's look: Inter, rounded corners, soft borders instead of heavy shadows. */
export function createAppTheme(mode) {
    const dark = mode === 'dark';
    const border = dark ? alpha('#94A3B8', 0.16) : '#E6E8F0';

    return createTheme({
        palette: {
            mode,
            // Lighter indigo in dark mode so links and active items stay readable
            primary: dark ? { main: '#818CF8', light: '#A5B4FC', dark: '#6366F1', contrastText: '#0B1020' } : { ...brand, contrastText: '#fff' },
            secondary: { main: '#14B8A6' },
            success: { main: '#16A34A' },
            warning: { main: '#F59E0B' },
            error: { main: '#E11D48' },
            background: dark
                ? { default: '#0B1020', paper: '#121A2E' }
                : { default: '#F5F6FB', paper: '#FFFFFF' },
            text: dark
                ? { primary: '#E2E8F0', secondary: '#94A3B8' }
                : { primary: '#0F172A', secondary: '#64748B' },
            divider: border,
        },
        shape: { borderRadius: 12 },
        typography: {
            fontFamily: '"Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
            h4: { fontWeight: 700, letterSpacing: '-0.02em' },
            h5: { fontWeight: 700, letterSpacing: '-0.01em' },
            h6: { fontWeight: 600 },
            subtitle1: { fontWeight: 600 },
            subtitle2: { fontWeight: 600 },
            button: { fontWeight: 600, textTransform: 'none' },
            overline: { fontWeight: 600, letterSpacing: '0.08em' },
        },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    body: { WebkitFontSmoothing: 'antialiased' },
                    // Native date/month pickers follow the colour mode
                    'input[type="date"]': { colorScheme: mode },
                },
            },
            MuiButton: {
                defaultProps: { disableElevation: true },
                styleOverrides: { root: { borderRadius: 10, paddingInline: 16 }, sizeLarge: { paddingBlock: 11 } },
            },
            MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
            MuiCard: {
                defaultProps: { elevation: 0 },
                styleOverrides: {
                    root: {
                        border: `1px solid ${border}`,
                        boxShadow: dark ? 'none' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04)',
                    },
                },
            },
            MuiCardHeader: {
                defaultProps: { slotProps: { title: { variant: 'subtitle1' }, subheader: { variant: 'body2' } } },
                styleOverrides: { root: { paddingBottom: 0 } },
            },
            MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
            MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10 } } },
            MuiTableCell: {
                styleOverrides: {
                    root: { borderColor: border },
                    head: {
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        color: dark ? '#94A3B8' : '#64748B',
                        backgroundColor: dark ? alpha('#94A3B8', 0.06) : '#F8FAFC',
                    },
                },
            },
            MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
            MuiListItemButton: { styleOverrides: { root: { borderRadius: 10 } } },
            MuiLinearProgress: { styleOverrides: { root: { borderRadius: 99, height: 8 }, bar: { borderRadius: 99 } } },
            MuiTooltip: { defaultProps: { arrow: true } },
        },
    });
}
