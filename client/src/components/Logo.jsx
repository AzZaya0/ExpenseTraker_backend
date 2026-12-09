import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';

export default function Logo({ inverted = false }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box sx={{
                width: 36, height: 36, borderRadius: 2.5, display: 'grid', placeItems: 'center',
                color: inverted ? 'primary.main' : '#fff',
                background: inverted ? '#fff' : 'linear-gradient(135deg, #6366F1 0%, #4338CA 100%)',
                boxShadow: inverted ? 'none' : '0 6px 16px rgba(79, 70, 229, 0.35)',
            }}>
                <AccountBalanceWalletRoundedIcon fontSize="small" />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.02em', color: inverted ? '#fff' : 'text.primary' }}>
                Expense<Box component="span" sx={{ color: inverted ? 'rgba(255,255,255,0.75)' : 'primary.main' }}>Tracker</Box>
            </Typography>
        </Box>
    );
}
