import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

/** A KPI tile: label, big value, icon, and anything extra underneath */
export default function StatCard({ label, value, icon: Icon, color = 'primary', valueColor, loading, children }) {
    return (
        <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>{label}</Typography>
                        <Typography variant="h5" sx={{ mt: 0.75, color: valueColor, fontVariantNumeric: 'tabular-nums' }} noWrap>
                            {loading ? <Skeleton width={110} /> : value}
                        </Typography>
                    </Box>
                    <Box sx={(theme) => ({
                        width: 44, height: 44, borderRadius: 3, display: 'grid', placeItems: 'center', flexShrink: 0,
                        color: `${color}.main`, bgcolor: alpha(theme.palette[color].main, 0.12),
                    })}>
                        <Icon />
                    </Box>
                </Box>
                {children && <Box sx={{ mt: 2 }}>{loading ? <Skeleton /> : children}</Box>}
            </CardContent>
        </Card>
    );
}
