import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';

/** Flat mark + serif wordmark. `inverted` is for dark panels. */
export default function Logo({ inverted = false }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box sx={{
                width: 32, height: 32, borderRadius: 1.5, display: 'grid', placeItems: 'center',
                bgcolor: inverted ? '#F5F3EE' : 'primary.main',
                color: inverted ? '#1B4F8F' : 'primary.contrastText',
            }}>
                <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 19 }} />
            </Box>
            <Typography sx={{
                fontFamily: (theme) => theme.typography.h4.fontFamily, fontWeight: 600, fontSize: '1.2rem',
                color: inverted ? '#F5F3EE' : 'text.primary',
            }}>
                Expense Tracker
            </Typography>
        </Box>
    );
}
