import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import Logo from './Logo.jsx';

const INK = '#F5F3EE';
const MUTED = 'rgba(245, 243, 238, 0.68)';
const RULE = 'rgba(245, 243, 238, 0.14)';

const SAMPLE = [
    ['Rent', 'Bills', '£850.00'],
    ['Weekly shop', 'Food', '£62.40'],
    ['Train to Leeds', 'Transport', '£23.10'],
    ['Pharmacy', 'Health', '£8.95'],
];

const POINTS = [
    'Log an expense in a few seconds',
    'Monthly budget with an early warning',
    'Charts by category and month',
    'Export everything to CSV',
];

/** A small "ledger page" preview, so the panel shows the product rather than decoration */
function LedgerPreview() {
    return (
        <Box sx={{ border: 1, borderColor: RULE, borderRadius: 2, p: 2.5, bgcolor: 'rgba(0,0,0,0.12)', maxWidth: 420 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Typography variant="overline" sx={{ color: MUTED }}>December</Typography>
                <Typography sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>£944.45 of £1,200</Typography>
            </Box>
            <Box sx={{ height: 4, borderRadius: 1, bgcolor: RULE, mt: 1, mb: 2 }}>
                <Box sx={{ width: '79%', height: '100%', borderRadius: 1, bgcolor: '#D9A23A' }} />
            </Box>
            {SAMPLE.map(([title, category, amount]) => (
                <Box key={title} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderTop: 1, borderColor: RULE }}>
                    <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{title}</Typography>
                        <Typography variant="caption" sx={{ color: MUTED }}>{category}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{amount}</Typography>
                </Box>
            ))}
        </Box>
    );
}

/** Split screen: product panel on the left (desktop only), form on the right */
export default function AuthLayout({ title, subtitle, children }) {
    return (
        <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: '5fr 4fr' } }}>
            <Box sx={{
                display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'space-between',
                p: 6, color: INK, bgcolor: '#102A4C',
            }}>
                <Logo inverted />

                <Box>
                    <Typography variant="h3" sx={{ maxWidth: 460, lineHeight: 1.15 }}>
                        Know where your money goes.
                    </Typography>
                    <Stack spacing={1.25} sx={{ mt: 3, mb: 5 }}>
                        {POINTS.map((point) => (
                            <Box key={point} sx={{ display: 'flex', gap: 1.25, alignItems: 'center', color: MUTED }}>
                                <CheckRoundedIcon sx={{ fontSize: 18, color: '#7EB2F2' }} />
                                <Typography variant="body2">{point}</Typography>
                            </Box>
                        ))}
                    </Stack>
                    <LedgerPreview />
                </Box>

                <Typography variant="caption" sx={{ color: MUTED }}>© {new Date().getFullYear()} Expense Tracker</Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 3, sm: 6 }, bgcolor: 'background.paper' }}>
                <Box sx={{ width: '100%', maxWidth: 380 }}>
                    <Box sx={{ display: { md: 'none' }, mb: 4 }}><Logo /></Box>
                    <Typography variant="h4" component="h1">{title}</Typography>
                    <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>{subtitle}</Typography>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
