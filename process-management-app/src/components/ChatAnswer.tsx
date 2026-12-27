import { Box } from '@mui/material';
import { ReactNode } from 'react';

// Renders the small part of markdown the assistant uses: paragraphs, bullet and numbered
// lists, **bold** and tables. Builds React elements only (no raw HTML), so text coming from
// the database can never run as code in the page.

const inline = (text: string): ReactNode[] =>
    text.split(/(\*\*[^*]+\*\*)/g).map((piece, i) =>
        piece.startsWith('**') && piece.endsWith('**') && piece.length > 4
            ? <strong key={i}>{piece.slice(2, -2)}</strong>
            : piece)

const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
const isTableRow = (line: string) => line.trim().startsWith('|')
const isDivider = (line: string) => /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes('-')
const bullet = /^\s*[-*•]\s+/
const numbered = /^\s*\d+[.)]\s+/

export default function ChatAnswer({ text }: { text: string }) {
    const lines = text.split('\n')
    const blocks: ReactNode[] = []
    let i = 0

    while (i < lines.length) {
        const start = i
        if (!lines[i].trim()) {
            i++
        } else if (isTableRow(lines[i]) && lines[i + 1] && isDivider(lines[i + 1])) {
            const head = cells(lines[i])
            i += 2
            const rows: string[][] = []
            while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]))
            blocks.push(
                <Box key={start} sx={{ overflowX: 'auto', my: 1 }}>
                    <Box component="table" sx={{
                        borderCollapse: 'collapse', fontSize: 12.5, minWidth: '100%',
                        '& th, & td': { border: '1px solid #dbe0e5', px: 1, py: 0.5, textAlign: 'left', verticalAlign: 'top' },
                        '& th': { backgroundColor: '#f1f3f5', fontWeight: 700, whiteSpace: 'nowrap' },
                        '& td': { backgroundColor: 'white' }
                    }}>
                        <thead><tr>{head.map((h, c) => <th key={c}>{inline(h)}</th>)}</tr></thead>
                        <tbody>{rows.map((r, n) => <tr key={n}>{head.map((_, c) => <td key={c}>{inline(r[c] || '')}</td>)}</tr>)}</tbody>
                    </Box>
                </Box>)
        } else if (bullet.test(lines[i]) || numbered.test(lines[i])) {
            const marker = bullet.test(lines[i]) ? bullet : numbered
            const items: string[] = []
            while (i < lines.length && marker.test(lines[i])) items.push(lines[i++].replace(marker, ''))
            blocks.push(
                <Box key={start} component={marker === bullet ? 'ul' : 'ol'} sx={{ my: 0.5, pl: 2.5 }}>
                    {items.map((item, n) => <li key={n}>{inline(item)}</li>)}
                </Box>)
        } else {
            blocks.push(<Box key={start} sx={{ my: 0.5 }}>{inline(lines[i].replace(/^#+\s+/, ''))}</Box>)
            i++
        }
    }
    return <>{blocks}</>
}
