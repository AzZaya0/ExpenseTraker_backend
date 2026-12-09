import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** Page title, optional subtitle, and actions on the right */
export default function PageHeader({ title, subtitle, actions }) {
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', gap: 2, mb: 3 }}>
            <Box>
                <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>{title}</Typography>
                {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
            </Box>
            {actions && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>{actions}</Box>}
        </Box>
    );
}
