import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

export default function EmptyState({ icon: Icon, title, description, action, compact = false }) {
    return (
        <Box sx={{ textAlign: 'center', py: compact ? 4 : 8, px: 2 }}>
            <Box sx={(theme) => ({
                width: compact ? 56 : 72, height: compact ? 56 : 72, mx: 'auto', mb: 2, borderRadius: '50%',
                display: 'grid', placeItems: 'center', color: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
            })}>
                <Icon sx={{ fontSize: compact ? 28 : 36 }} />
            </Box>
            <Typography variant="subtitle1">{title}</Typography>
            {description && (
                <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 360, mx: 'auto' }}>{description}</Typography>
            )}
            {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
        </Box>
    );
}
