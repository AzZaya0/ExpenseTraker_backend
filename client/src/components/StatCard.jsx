import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

/** Phones and small tablets: stat cards sit in a compact 2×2 grid */
export const COMPACT = (theme) => theme.breakpoints.down(768);

/**
 * A KPI tile: label, big value, icon, and a detail line underneath.
 * Under 768px the tile gets tighter, shows `shortLabel` (if given) instead of `label`,
 * and hides the detail line unless `keepOnMobile`.
 */
export default function StatCard({ label, shortLabel, value, icon: Icon, color = 'primary', valueColor, loading, keepOnMobile = false, children }) {
    return (
        <Card sx={{ height: '100%' }}>
            <CardContent sx={(theme) => ({
                p: 2.5, '&:last-child': { pb: 2.5 },
                [COMPACT(theme)]: { p: 1.75, '&:last-child': { pb: 1.75 } },
            })}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5 }}>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" color="text.secondary" noWrap
                                    sx={(theme) => ({ fontWeight: 500, [COMPACT(theme)]: { fontSize: '0.8rem' } })}>
                            {shortLabel ? (
                                <>
                                    <Box component="span" sx={(theme) => ({ [COMPACT(theme)]: { display: 'none' } })}>{label}</Box>
                                    <Box component="span" sx={(theme) => ({ display: 'none', [COMPACT(theme)]: { display: 'inline' } })}>{shortLabel}</Box>
                                </>
                            ) : label}
                        </Typography>
                        <Typography variant="h5" noWrap
                                    sx={(theme) => ({ mt: 0.75, color: valueColor, fontVariantNumeric: 'tabular-nums',
                                                      [COMPACT(theme)]: { fontSize: '1.15rem', mt: 0.5 } })}>
                            {loading ? <Skeleton width={110} /> : value}
                        </Typography>
                    </Box>
                    <Box sx={(theme) => ({
                        width: 44, height: 44, borderRadius: 2, display: 'grid', placeItems: 'center', flexShrink: 0,
                        color: `${color}.main`, bgcolor: alpha(theme.palette[color].main, 0.12),
                        [COMPACT(theme)]: { width: 30, height: 30, '& svg': { fontSize: 18 } },
                    })}>
                        <Icon />
                    </Box>
                </Box>
                {children && (
                    <Box sx={(theme) => ({
                        mt: 2,
                        [COMPACT(theme)]: keepOnMobile ? { mt: 1.25, '& .MuiTypography-root': { fontSize: '0.78rem' } } : { display: 'none' },
                    })}>
                        {loading ? <Skeleton /> : children}
                    </Box>
                )}
            </CardContent>
        </Card>
    );
}
