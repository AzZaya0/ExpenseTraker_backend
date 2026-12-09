import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import EmptyState from '../EmptyState.jsx';
import { currentMonth, monthLabel } from '../../format.js';

// The card stretches to the height of its row (Recent activity); rows share the space evenly
const cardSx = { height: '100%', display: 'flex', flexDirection: 'column' };
const contentSx = { flexGrow: 1, display: 'flex', flexDirection: 'column', pt: 0.5 };

export function InsightsSkeleton() {
    return (
        <Card sx={cardSx}>
            <CardHeader title={<Skeleton width={90} />} subheader={<Skeleton width={160} />} />
            <CardContent sx={contentSx}>
                <Stack spacing={2.25}>
                    {[0, 1, 2, 3].map((i) => (
                        <Box key={i} sx={{ display: 'flex', gap: 1.5 }}>
                            <Skeleton variant="rounded" width={32} height={32} />
                            <Box sx={{ flexGrow: 1 }}><Skeleton /><Skeleton width="60%" /></Box>
                        </Box>
                    ))}
                </Stack>
            </CardContent>
        </Card>
    );
}

/** Up to four rule-based insights (see insights.js), or a friendly empty state */
export default function InsightsCard({ insights, month }) {
    return (
        <Card sx={cardSx}>
            <CardHeader title="Insights"
                        subheader={month === currentMonth() ? 'Things worth knowing this month' : `Things worth knowing about ${monthLabel(month)}`} />
            <CardContent sx={{ ...contentSx, '&:last-child': { pb: 2 } }}>
                {insights.length === 0 ? (
                    <Box sx={{ flexGrow: 1, display: 'grid', placeItems: 'center' }}>
                        <EmptyState compact icon={LightbulbOutlinedIcon} title="No insights yet"
                                    description="Add a few expenses and we'll point out patterns in your spending here." />
                    </Box>
                ) : (
                    <Stack divider={<Divider flexItem />} sx={{ flexGrow: 1 }}>
                        {insights.map(({ icon: Icon, text, tone = 'primary' }) => (
                            <Box key={text} sx={{ flex: 1, display: 'flex', gap: 1.5, alignItems: 'center', py: 1.5 }}>
                                <Box sx={(theme) => ({
                                    width: 32, height: 32, borderRadius: 1.5, flexShrink: 0, display: 'grid', placeItems: 'center',
                                    color: `${tone}.main`, bgcolor: alpha(theme.palette[tone].main, theme.palette.mode === 'dark' ? 0.18 : 0.1),
                                })}>
                                    <Icon sx={{ fontSize: 18 }} />
                                </Box>
                                <Typography variant="body2" sx={{ lineHeight: 1.5 }}>{text}</Typography>
                            </Box>
                        ))}
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
}
