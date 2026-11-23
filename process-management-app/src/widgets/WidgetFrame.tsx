import * as React from 'react';
import { Box, Card, Typography } from '@mui/material';

interface WidgetFrameProps {
    title: string;
    children: React.ReactNode;
}

// Plain-MUI equivalent of v2's V2Panel — used as chrome for widgets that aren't already
// self-contained Cards (StatTile/OrderProgressRow render their own Card already).
export default function WidgetFrame({ title, children }: WidgetFrameProps) {
    return (
        <Card sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, flexShrink: 0 }}>{title}</Typography>
            <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                {children}
            </Box>
        </Card>
    );
}
