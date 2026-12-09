import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function NotFound() {
    return (
        <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center', p: 3 }}>
            <Box>
                <Typography sx={{ fontSize: { xs: 96, sm: 140 }, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.05em',
                                  background: 'linear-gradient(135deg, #6366F1, #14B8A6)', WebkitBackgroundClip: 'text', color: 'transparent' }}>
                    404
                </Typography>
                <Typography variant="h5" sx={{ mt: 2 }}>Page not found</Typography>
                <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>The page you're looking for doesn't exist or has moved.</Typography>
                <Button component={RouterLink} to="/dashboard" variant="contained" size="large">Back to dashboard</Button>
            </Box>
        </Box>
    );
}
