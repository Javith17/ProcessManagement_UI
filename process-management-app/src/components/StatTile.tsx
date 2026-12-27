import { Card, Typography, Box } from '@mui/material';

interface StatTileProps {
    label: string;
    value: number | string;
    sub?: string;
    color?: string;
    onClick?: () => void;
    compact?: boolean;
}

export default function StatTile({ label, value, sub, color = '#007fff', onClick, compact = false }: StatTileProps) {
    return (
        <Card
            onClick={onClick}
            sx={{
                p: compact ? 1.25 : 2,
                cursor: onClick ? 'pointer' : 'default',
                borderLeft: `4px solid ${color}`,
                display: 'flex',
                flexDirection: 'column',
                gap: compact ? 0.25 : 0.5,
                height: '100%',
                '&:hover': onClick ? { boxShadow: 2 } : undefined,
            }}
        >
            <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', fontWeight: 700, fontSize: compact ? '10px' : undefined }}>
                {label}
            </Typography>
            <Typography variant={compact ? 'h6' : 'h5'} sx={{ fontWeight: 700 }}>
                {value}
            </Typography>
            {sub && (
                <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: compact ? '10px' : undefined }}>{sub}</Typography>
                </Box>
            )}
        </Card>
    );
}
