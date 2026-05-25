import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { aiAPI } from '../services/api';
import { getApiErrorMessage } from '../utils/apiError';
import '../styles/aiHelpline.css';

const STORAGE_KEY = 'ciphercampus-ai-chat';
const MAX_MESSAGE_LEN = 500;

const QUICK_ACTIONS = [
    'How do I upload a document?',
    'Explain AES encryption simply',
    'How to share files?',
    'Summarize my recent documents',
];

function pageFromPath(pathname) {
    const segment = (pathname || '/').replace(/^\//, '').split('/')[0] || 'dashboard';
    return segment || 'dashboard';
}

function loadStoredChat() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function formatTime(ts) {
    try {
        return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
        return '';
    }
}

const AiIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="rgba(255,255,255,0.35)" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 10.5h8M8 13.5h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="9" cy="9" r="1" fill="currentColor" />
        <circle cx="15" cy="9" r="1" fill="currentColor" />
    </svg>
);

const AIHelpline = () => {
    const location = useLocation();
    const [open, setOpen] = useState(false);
    const [minimized, setMinimized] = useState(false);
    const [messages, setMessages] = useState(loadStoredChat);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [offlineMode, setOfflineMode] = useState(false);
    const bodyRef = useRef(null);
    const inputRef = useRef(null);

    const pageContext = useMemo(() => pageFromPath(location.pathname), [location.pathname]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    }, [messages]);

    useEffect(() => {
        if (open && !minimized && bodyRef.current) {
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
    }, [messages, loading, open, minimized]);

    useEffect(() => {
        if (open && !minimized) {
            inputRef.current?.focus();
        }
    }, [open, minimized]);

    const historyForApi = useCallback(
        (list) =>
            list
                .filter((m) => m.role === 'user' || m.role === 'assistant')
                .slice(-5)
                .map((m) => ({ role: m.role, content: m.content })),
        []
    );

    const sendMessage = useCallback(
        async (rawText) => {
            const text = String(rawText || '').trim().slice(0, MAX_MESSAGE_LEN);
            if (!text || loading) return;

            setError('');
            const userMsg = {
                id: `u-${Date.now()}`,
                role: 'user',
                content: text,
                ts: Date.now(),
            };

            const nextMessages = [...messages, userMsg];
            setMessages(nextMessages);
            setInput('');
            setLoading(true);

            try {
                const response = await aiAPI.chat({
                    message: text,
                    context: { page: pageContext },
                    history: historyForApi(messages),
                });

                const reply =
                    response.data?.reply ||
                    "I'm not sure about that. Try asking in a different way or check your documents.";

                const src = response.data?.source;
                if (
                    src === 'local_fallback' ||
                    src === 'vault_list' ||
                    src === 'document_summary' ||
                    src === 'not_configured' ||
                    src === 'unavailable'
                ) {
                    setOfflineMode(src !== 'openai');
                } else if (src === 'openai') {
                    setOfflineMode(false);
                }

                setMessages([
                    ...nextMessages,
                    {
                        id: `a-${Date.now()}`,
                        role: 'assistant',
                        content: reply,
                        ts: Date.now(),
                    },
                ]);
            } catch (err) {
                const fallback =
                    err.response?.data?.reply ||
                    "I'm not sure about that. Try asking in a different way or check your documents.";
                setMessages([
                    ...nextMessages,
                    {
                        id: `a-${Date.now()}`,
                        role: 'assistant',
                        content: fallback,
                        ts: Date.now(),
                    },
                ]);
                setError(getApiErrorMessage(err, 'Could not reach AI helpline.'));
            } finally {
                setLoading(false);
            }
        },
        [historyForApi, loading, messages, pageContext]
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleClear = () => {
        setMessages([]);
        setError('');
        localStorage.removeItem(STORAGE_KEY);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input);
        }
    };

    return (
        <div className="ai-helpline-root">
            {open && (
                <div
                    className={`ai-helpline-panel${minimized ? ' is-minimized' : ''}`}
                    role="dialog"
                    aria-label="CipherCampus AI helpline"
                >
                    <header className="ai-helpline-header">
                        <div className="ai-helpline-header__title">
                            <strong>CipherCampus AI</strong>
                            <span>
                                Academic helpline · {pageContext}
                                {offlineMode && ' · built-in help'}
                            </span>
                        </div>
                        <div className="ai-helpline-header__actions">
                            <button
                                type="button"
                                onClick={() => setMinimized((v) => !v)}
                                aria-label={minimized ? 'Expand chat' : 'Minimize chat'}
                            >
                                {minimized ? '+' : '–'}
                            </button>
                            <button type="button" onClick={handleClear} aria-label="Clear chat">
                                Clr
                            </button>
                            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">
                                X
                            </button>
                        </div>
                    </header>

                    {!minimized && (
                        <>
                            <div className="ai-helpline-body" ref={bodyRef}>
                                {messages.length === 0 && (
                                    <div className="ai-helpline-empty">
                                        Ask about CipherCampus features, study help, or your recent documents.
                                        Pick a suggestion below to get started.
                                    </div>
                                )}

                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`ai-helpline-msg ai-helpline-msg--${msg.role}`}
                                    >
                                        <div className="ai-helpline-msg__bubble">{msg.content}</div>
                                        <span className="ai-helpline-msg__time">{formatTime(msg.ts)}</span>
                                    </div>
                                ))}

                                {loading && (
                                    <div className="ai-helpline-typing" aria-live="polite">
                                        AI is thinking...
                                        <span className="ai-helpline-typing__dots" aria-hidden="true">
                                            <span />
                                            <span />
                                            <span />
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="ai-helpline-quick">
                                {QUICK_ACTIONS.map((label) => (
                                    <button
                                        key={label}
                                        type="button"
                                        onClick={() => {
                                            setInput(label);
                                            inputRef.current?.focus();
                                        }}
                                        disabled={loading}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>

                            <form className="ai-helpline-input-row" onSubmit={handleSubmit}>
                                <textarea
                                    ref={inputRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value.slice(0, MAX_MESSAGE_LEN))}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask CipherCampus AI..."
                                    rows={2}
                                    disabled={loading}
                                    maxLength={MAX_MESSAGE_LEN}
                                    aria-label="Message to AI helpline"
                                />
                                <button type="submit" disabled={loading || !input.trim()}>
                                    Send
                                </button>
                            </form>

                            {error && (
                                <div className="error" role="alert">
                                    {error}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            <button
                type="button"
                className="ai-helpline-toggle"
                onClick={() => {
                    setOpen((v) => !v);
                    setMinimized(false);
                }}
                aria-expanded={open}
                aria-label={open ? 'Close AI helpline' : 'Open AI helpline'}
            >
                <span className="ai-helpline-toggle__icon">
                    <AiIcon />
                </span>
                <span className="ai-helpline-toggle__label">AI Help</span>
            </button>
        </div>
    );
};

export default AIHelpline;
