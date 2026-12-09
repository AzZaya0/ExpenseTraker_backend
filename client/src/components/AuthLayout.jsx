import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import FileDownloadRoundedIcon from '@mui/icons-material/FileDownloadRounded';
import Logo from './Logo.jsx';

const FEATURES = [
    { icon: InsightsRoundedIcon, title: 'See where it goes', text: 'Charts by category and month, at a glance.' },
    { icon: SavingsRoundedIcon, title: 'Stay on budget', text: 'Set a monthly budget and get warned before you overspend.' },
    { icon: FileDownloadRoundedIcon, title: 'Own your data', text: 'Filter, search and export everything to CSV.' },
];

/** Split screen: brand panel on the left (desktop only), form on the right */
export default function AuthLayout({ title, subtitle, children }) {
    return (
        <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: '5fr 4fr' } }}>
            <Box sx={{
                display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'space-between',
                p: 6, color: '#fff', position: 'relative', overflow: 'hidden',
                background: 'linear-gradient(145deg, #4338CA 0%, #6366F1 55%, #14B8A6 130%)',
            }}>
                {/* soft decorative circles */}
                <Box sx={{ position: 'absolute', width: 420, height: 420, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.07)', top: -120, right: -140 }} />
                <Box sx={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.06)', bottom: -90, left: -80 }} />

                <Box sx={{ position: 'relative' }}><Logo inverted /></Box>

                <Box sx={{ position: 'relative', maxWidth: 480 }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15 }}>
                        Take control of your spending.
                    </Typography>
                    <Typography sx={{ mt: 2, opacity: 0.85, fontSize: '1.1rem' }}>
                        Track every expense, stick to your budget and understand your money — all in one place.
                    </Typography>
                    <Stack spacing={2.5} sx={{ mt: 5 }}>
                        {FEATURES.map(({ icon: Icon, title, text }) => (
                            <Box key={title} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                                <Box sx={{ width: 42, height: 42, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.16)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                                    <Icon />
                                </Box>
                                <Box>
                                    <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.8 }}>{text}</Typography>
                                </Box>
                            </Box>
                        ))}
                    </Stack>
                </Box>

                <Typography variant="body2" sx={{ position: 'relative', opacity: 0.7 }}>
                    © {new Date().getFullYear()} Expense Tracker
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 3, sm: 6 }, bgcolor: 'background.paper' }}>
                <Box sx={{ width: '100%', maxWidth: 400 }}>
                    <Box sx={{ display: { md: 'none' }, mb: 4 }}><Logo /></Box>
                    <Typography variant="h4" component="h1">{title}</Typography>
                    <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>{subtitle}</Typography>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
