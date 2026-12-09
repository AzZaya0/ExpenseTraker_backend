import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function NotFound() {
    return (
        <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center', p: 3 }}>
            <Box>
                <Typography variant="h3" component="p" sx={{ fontSize: { xs: 88, sm: 128 }, lineHeight: 1, color: 'text.secondary' }}>
                    404
                </Typography>
                <Typography variant="h5" sx={{ mt: 2 }}>Page not found</Typography>
                <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>The page you're looking for doesn't exist or has moved.</Typography>
                <Button component={RouterLink} to="/dashboard" variant="contained" size="large">Back to dashboard</Button>
            </Box>
        </Box>
    );
}
