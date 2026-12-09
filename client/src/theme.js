import { alpha, createTheme } from '@mui/material/styles';

/*
 * "Ledger" look: warm paper and ink-blue accent in light mode, true black in dark mode, hairline borders.
 * No gradients or glows — surfaces are flat and separated by borders.
 */
const SERIF = '"Source Serif 4 Variable", "Source Serif 4", Georgia, "Times New Roman", serif';
const SANS = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const palettes = {
    light: {
        primary: { main: '#1B4F8F', light: '#2C66AE', dark: '#123A6B', contrastText: '#FFFFFF' },
        secondary: { main: '#16917A', contrastText: '#FFFFFF' },
        success: { main: '#2E7D4F' },
        warning: { main: '#B7791F' },
        error: { main: '#B4382B' },
        info: { main: '#1B4F8F' },
        background: { default: '#F5F3EE', paper: '#FFFEFB' },
        text: { primary: '#1C1A17', secondary: '#6B655C' },
        divider: '#E5E0D5',
        tableHead: '#F8F6F1',
    },
    dark: {
        primary: { main: '#7EB2F2', light: '#A6CBF7', dark: '#4F8BD6', contrastText: '#05101F' },
        secondary: { main: '#2FA88C', contrastText: '#04130F' },
        success: { main: '#5FBF8A' },
        warning: { main: '#D9A23A' },
        error: { main: '#E0705F' },
        info: { main: '#7EB2F2' },
        // True black page, near-black cards
        background: { default: '#000000', paper: '#0E0E0E' },
        text: { primary: '#EDEDED', secondary: '#A1A1A1' },
        divider: '#262626',
        tableHead: '#141414',
    },
};

export function createAppTheme(mode) {
    const { tableHead, ...palette } = palettes[mode];
    const dark = mode === 'dark';

    return createTheme({
        palette: { mode, ...palette },
        shape: { borderRadius: 8 },
        typography: {
            fontFamily: SANS,
            h3: { fontFamily: SERIF, fontWeight: 600, letterSpacing: '-0.01em' },
            h4: { fontFamily: SERIF, fontWeight: 600, letterSpacing: '-0.01em' },
            h5: { fontWeight: 600, fontVariantNumeric: 'tabular-nums' },
            h6: { fontFamily: SERIF, fontWeight: 600 },
            subtitle1: { fontWeight: 600 },
            subtitle2: { fontWeight: 600 },
            button: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
            overline: { fontWeight: 600, letterSpacing: '0.1em' },
        },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    body: { WebkitFontSmoothing: 'antialiased' },
                    'input[type="date"]': { colorScheme: mode },
                },
            },
            MuiButton: {
                defaultProps: { disableElevation: true },
                styleOverrides: { root: { borderRadius: 6, paddingInline: 16 }, sizeLarge: { paddingBlock: 10 } },
            },
            MuiFab: { styleOverrides: { root: { boxShadow: 'none' } } },
            MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
            MuiCard: {
                defaultProps: { elevation: 0 },
                styleOverrides: { root: { border: `1px solid ${palette.divider}`, boxShadow: 'none' } },
            },
            MuiCardHeader: {
                defaultProps: { slotProps: { title: { variant: 'subtitle1' }, subheader: { variant: 'body2' } } },
                styleOverrides: { root: { paddingBottom: 0 } },
            },
            MuiDialog: { styleOverrides: { paper: { borderRadius: 10, border: `1px solid ${palette.divider}` } } },
            MuiMenu: { styleOverrides: { paper: { border: `1px solid ${palette.divider}`, boxShadow: '0 8px 24px rgba(28, 26, 23, 0.10)' } } },
            MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 6 } } },
            MuiTableCell: {
                styleOverrides: {
                    root: { borderColor: palette.divider },
                    head: {
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: palette.text.secondary,
                        backgroundColor: tableHead,
                    },
                },
            },
            MuiChip: { styleOverrides: { root: { fontWeight: 500, borderRadius: 6 } } },
            MuiListItemButton: { styleOverrides: { root: { borderRadius: 6 } } },
            MuiLinearProgress: {
                styleOverrides: {
                    root: { borderRadius: 2, height: 6, backgroundColor: dark ? '#262626' : '#ECE8DF' },
                    bar: { borderRadius: 2 },
                },
            },
            MuiToggleButton: { styleOverrides: { root: { borderRadius: 6, textTransform: 'none' } } },
            MuiAlert: { styleOverrides: { root: { borderRadius: 8 }, standard: { border: '1px solid', borderColor: alpha(dark ? '#fff' : '#000', 0.06) } } },
            MuiTooltip: { defaultProps: { arrow: true } },
        },
    });
}
