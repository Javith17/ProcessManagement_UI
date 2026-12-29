import { Box, Button, CircularProgress, Fab, IconButton, Paper, TextField, Tooltip, Typography } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SendIcon from '@mui/icons-material/Send';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import { useEffect, useRef, useState } from 'react';
import axiosInstance from '../api/axiosInstance';
import { getPermissionScreens } from '../utils/Permissions';
import { useIsAnyRightDrawerOpen } from '../hooks/rightDrawerOpenState';
import ChatAnswer from './ChatAnswer';

type Message = { role: 'user' | 'assistant', content: string, failed?: boolean }

// Strips the markdown ChatAnswer renders so speech synthesis doesn't read out
// table pipes, dashes or asterisks.
const toSpeech = (text: string) =>
    text
        .split('\n')
        .filter((line) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(line) || !line.includes('-'))
        .map((line) => line.trim().startsWith('|') ? line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()).join(', ') : line)
        .join('. ')
        .replace(/\*\*/g, '')
        .replace(/^#+\s+/gm, '')
        .replace(/^\s*[-*•]\s+/gm, '')
        .replace(/^\s*\d+[.)]\s+/gm, '')
        .trim()

// Starter questions, shown only to users whose role has the matching screen
const starters: { screens: string[], question: string }[] = [
    { screens: ['orders', 'assembly', 'stores'], question: 'Which items are overdue, and with which vendor?' },
    { screens: ['orders', 'assembly'], question: 'Show me all open orders' },
    { screens: ['parts', 'stores'], question: 'Which parts are below minimum stock?' },
    { screens: ['quotations'], question: 'Which quotations need follow-up this week?' },
    { screens: ['financeTransactions'], question: 'How much did we pay this month?' },
    { screens: ['attendance'], question: 'Who was absent yesterday?' },
]

// Floating chat button and panel. Rendered once inside each protected layout, so the
// conversation stays while the user moves between pages.
export default function ChatAssistant() {
    const [open, setOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [listening, setListening] = useState(false)
    const [speechEnabled, setSpeechEnabled] = useState(true)
    const conversation = useRef(0) // changes on clear, so a late answer isn't added to a new chat
    const listRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const recognitionRef = useRef<any>(null)
    // Browser speech-to-text: dictated words only replace the input field, the user
    // still reviews/edits and hits Send before anything reaches the API.
    const SpeechRecognitionAPI = typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
    const speechSynthesisSupported = typeof window !== 'undefined' && !!window.speechSynthesis
    // A V2Drawer's footer actions (e.g. Save/Cancel) sit in the same bottom-right
    // corner as this component's own fixed position, so it stays out of the way
    // entirely while any right-side drawer is open.
    const rightDrawerOpen = useIsAnyRightDrawerOpen()

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
    }, [messages, loading, open])

    const screens: string[] = getPermissionScreens() || []
    const suggestions = starters.filter((s) => s.screens.some((x) => screens.includes(x))).slice(0, 4)

    const send = async (text: string) => {
        const question = text.trim()
        if (!question || loading) return
        const current = conversation.current
        // a failed question and its error message are not part of the conversation
        const history = messages.filter((m) => !m.failed)
        const asked: Message = { role: 'user', content: question }
        setMessages((m) => [...m, asked])
        setInput('')
        setLoading(true)
        try {
            const token = JSON.parse(localStorage.getItem('userDetail') as string)?.accessToken
            const response = await axiosInstance.post('chat/ask',
                { messages: [...history, asked].map(({ role, content }) => ({ role, content })) },
                { headers: { Authorization: 'Bearer ' + token }, timeout: 60000 })
            if (current !== conversation.current) return
            setMessages((m) => [...m, { role: 'assistant', content: response.data.answer }])
            if (speechEnabled && speechSynthesisSupported) {
                window.speechSynthesis.cancel()
                window.speechSynthesis.speak(new SpeechSynthesisUtterance(toSpeech(response.data.answer)))
            }
        } catch (err: any) {
            if (current !== conversation.current) return
            const reason = err?.response?.data?.error
            const known = typeof reason === 'string' && err.response.status !== 500 && reason !== 'Forbidden'
            setMessages((m) => [
                ...m.map((x) => x === asked ? { ...x, failed: true } : x),
                { role: 'assistant', failed: true, content: known ? reason : "Couldn't reach the assistant. Please check your connection and try again." }
            ])
        } finally {
            if (current === conversation.current) {
                setLoading(false)
                inputRef.current?.focus()
            }
        }
    }

    const clear = () => {
        conversation.current++
        setMessages([])
        setLoading(false)
        if (speechSynthesisSupported) window.speechSynthesis.cancel()
    }

    const toggleSpeech = () => {
        if (speechEnabled && speechSynthesisSupported) window.speechSynthesis.cancel()
        setSpeechEnabled((v) => !v)
    }

    const toggleListening = () => {
        if (!SpeechRecognitionAPI) return
        if (listening) {
            recognitionRef.current?.stop()
            return
        }
        const recognition = new SpeechRecognitionAPI()
        recognition.lang = 'en-US'
        recognition.interimResults = false
        recognition.maxAlternatives = 1
        recognition.onresult = (event: any) => {
            const transcript = Array.from(event.results).map((r: any) => r[0].transcript).join(' ')
            setInput((prev) => (prev ? prev.trim() + ' ' : '') + transcript.trim())
        }
        recognition.onerror = () => setListening(false)
        recognition.onend = () => setListening(false)
        recognitionRef.current = recognition
        setListening(true)
        recognition.start()
    }

    useEffect(() => () => {
        recognitionRef.current?.stop()
        if (speechSynthesisSupported) window.speechSynthesis.cancel()
    }, [])

    if (rightDrawerOpen) {
        return null
    }

    if (!open) {
        return (
            <Tooltip title="Ask the assistant" placement="left">
                <Fab color="primary" aria-label="Open assistant" onClick={() => setOpen(true)}
                    sx={{ position: 'fixed', right: 24, bottom: 24, zIndex: 1250 }}>
                    <ChatIcon />
                </Fab>
            </Tooltip>
        )
    }

    return (
        <Paper elevation={8} role="dialog" aria-label="Assistant"
            onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
            sx={{
                position: 'fixed', zIndex: 1250, display: 'flex', flexDirection: 'column', overflow: 'hidden',
                right: { xs: 0, sm: 24 }, bottom: { xs: 0, sm: 24 },
                width: { xs: '100%', sm: 440 }, height: { xs: '100%', sm: 'min(640px, calc(100vh - 110px))' },
                borderRadius: { xs: 0, sm: 2 }, boxShadow: '0 20px 48px rgba(15,18,22,0.28)'
            }}>
            <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, backgroundColor: 'primary.main', color: 'white' }}>
                <Typography sx={{ flexGrow: 1, fontWeight: 700 }}>Assistant</Typography>
                {messages.length > 0 &&
                    <Tooltip title="Clear chat">
                        <IconButton size="small" aria-label="Clear chat" onClick={clear} sx={{ color: 'white' }}><DeleteOutlineIcon fontSize="small" /></IconButton>
                    </Tooltip>}
                {speechSynthesisSupported &&
                    <Tooltip title={speechEnabled ? 'Mute spoken replies' : 'Read replies aloud'}>
                        <IconButton size="small" aria-label={speechEnabled ? 'Mute spoken replies' : 'Read replies aloud'}
                            onClick={toggleSpeech} sx={{ color: 'white' }}>
                            {speechEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
                        </IconButton>
                    </Tooltip>}
                <IconButton size="small" aria-label="Close assistant" onClick={() => { setOpen(false); if (speechSynthesisSupported) window.speechSynthesis.cancel() }} sx={{ color: 'white' }}><CloseIcon fontSize="small" /></IconButton>
            </Box>

            <Box ref={listRef} aria-live="polite" sx={{ flexGrow: 1, overflowY: 'auto', p: 2, backgroundColor: '#f7f8fa' }}>
                {messages.length === 0 &&
                    <Box>
                        <Typography sx={{ fontSize: 14, mb: 1.5 }}>Ask about the data in this app. I can look things up, but I can't change anything.</Typography>
                        {suggestions.map((s) =>
                            <Button key={s.question} variant="outlined" color="primary" size="small" onClick={() => send(s.question)}
                                sx={{ display: 'block', textAlign: 'left', mb: 1, backgroundColor: 'white' }}>{s.question}</Button>)}
                    </Box>}
                {messages.map((m, i) =>
                    <Box key={i} sx={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                        <Box sx={{
                            maxWidth: m.role === 'user' ? '85%' : '100%', px: 1.5, py: 1, borderRadius: 2,
                            fontSize: 14, lineHeight: 1.5, overflowWrap: 'anywhere',
                            backgroundColor: m.role === 'user' ? '#fbe6ea' : 'white',
                            border: '1px solid', borderColor: m.role === 'user' ? '#f3c9d2' : '#dbe0e5',
                            color: m.role === 'assistant' && m.failed ? '#b3261e' : '#1b2027',
                            ...(m.role === 'user' && { whiteSpace: 'pre-wrap' })
                        }}>
                            {m.role === 'user' ? m.content : <ChatAnswer text={m.content} />}
                        </Box>
                    </Box>)}
                {loading &&
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#5b6572', fontSize: 13 }}>
                        <CircularProgress size={16} /> Looking it up…
                    </Box>}
            </Box>

            <Box component="form" onSubmit={(e: any) => { e.preventDefault(); send(input) }}
                sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, p: 1.5, borderTop: '1px solid #dbe0e5' }}>
                <TextField fullWidth multiline maxRows={4} size="small" autoFocus placeholder={listening ? 'Listening…' : 'Ask a question'}
                    value={input} inputRef={inputRef} onChange={(e) => setInput(e.target.value)}
                    inputProps={{ maxLength: 1000, 'aria-label': 'Your question' }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input) }
                    }} />
                {SpeechRecognitionAPI &&
                    <Tooltip title={listening ? 'Stop recording' : 'Speak your question'}>
                        <IconButton color={listening ? 'error' : 'default'} aria-label={listening ? 'Stop recording' : 'Speak your question'}
                            onClick={toggleListening} disabled={loading}>
                            {listening ? <MicOffIcon /> : <MicIcon />}
                        </IconButton>
                    </Tooltip>}
                <IconButton type="submit" color="primary" aria-label="Send" disabled={!input.trim() || loading}><SendIcon /></IconButton>
            </Box>
        </Paper>
    )
}
