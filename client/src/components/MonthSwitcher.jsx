import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { currentMonth, monthLabel } from '../format.js';

function shift(month, by) {
    const [y, m] = month.split('-').map(Number);
    const date = new Date(y, m - 1 + by, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** ‹ December 2026 › with a "This month" shortcut. Months after the current one are not offered. */
export default function MonthSwitcher({ month, onChange }) {
    const isCurrent = month >= currentMonth();
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {!isCurrent && (
                <Button size="small" onClick={() => onChange(currentMonth())} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                    This month
                </Button>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', border: 1, borderColor: 'divider', borderRadius: 2.5, bgcolor: 'background.paper' }}>
                <Tooltip title="Previous month">
                    <IconButton size="small" onClick={() => onChange(shift(month, -1))} aria-label="Previous month">
                        <ChevronLeftRoundedIcon />
                    </IconButton>
                </Tooltip>
                <Typography variant="subtitle2" sx={{ minWidth: 130, textAlign: 'center' }}>{monthLabel(month)}</Typography>
                <Tooltip title="Next month">
                    <span>
                        <IconButton size="small" onClick={() => onChange(shift(month, 1))} disabled={isCurrent} aria-label="Next month">
                            <ChevronRightRoundedIcon />
                        </IconButton>
                    </span>
                </Tooltip>
            </Box>
        </Box>
    );
}
