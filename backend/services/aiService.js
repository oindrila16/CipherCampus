const logger = require('../logger');
const {
    buildDocumentContextFromDocs,
    fetchUserDocuments,
    isVaultInventoryQuestion,
    isDocumentSummaryQuestion,
    formatVaultListReply,
    formatDocumentSummaryReply,
} = require('./documentContext');
const { tryLocalHelplineReply } = require('./aiHelplineFallback');

const SYSTEM_PROMPT = `You are CipherCampus AI, an academic assistant.

You help users with:
1. Using platform features:
   - document vault (upload, share, folders)
   - messaging
   - academic feed
   - notifications

2. Academic help:
   - explain concepts clearly
   - summarize notes
   - guide study approaches

Rules:
- Keep answers concise and helpful
- Do NOT hallucinate platform features
- If unsure, say you don't know
- Do NOT request sensitive information
- Do NOT ask for passwords, OTP codes, private keys, or session tokens
- Document vault files are encrypted; only use provided document metadata (names and previews), never claim you read full file contents`;

const PAGE_LABELS = {
    dashboard: 'Dashboard',
    feed: 'Academic Feed',
    messages: 'Messages',
    documents: 'Document Vault',
    profile: 'Profile',
    reports: 'Reports',
    admin: 'Admin Panel',
};

const FALLBACK_REPLY =
    "I'm not sure about that. Try asking in a different way or check your documents.";

const UNAVAILABLE_REPLY =
    'The AI helpline is temporarily unavailable. Please try again in a moment.';

function isQuotaOrBillingError(err) {
    const msg = String(err?.message || '').toLowerCase();
    return (
        err?.status === 429 ||
        msg.includes('quota') ||
        msg.includes('billing') ||
        msg.includes('insufficient_quota')
    );
}

function resolveFailureReply(err, userMessage, page, documents = []) {
    const local = tryLocalHelplineReply(userMessage, page, { documents });
    if (local) {
        return { reply: local, source: 'local_fallback' };
    }

    if (err?.status === 401 || String(err?.message || '').toLowerCase().includes('api key')) {
        return {
            reply:
                'Cloud AI is not available (invalid OpenAI API key). Check OPENAI_API_KEY in backend/.env and restart the server.',
            source: 'auth_error',
        };
    }

    if (err?.name === 'AbortError' || err?.code === 'ABORT_ERR') {
        return {
            reply: 'The AI request timed out. Please try a shorter question or try again.',
            source: 'timeout',
        };
    }

    return { reply: UNAVAILABLE_REPLY, source: 'unavailable' };
}

function sanitizeText(value, maxLen = 500) {
    return String(value || '')
        .replace(/\0/g, '')
        .trim()
        .slice(0, maxLen);
}

function normalizeHistory(history) {
    if (!Array.isArray(history)) return [];

    return history
        .slice(-10)
        .map((item) => ({
            role: item.role === 'assistant' ? 'assistant' : 'user',
            content: sanitizeText(item.content, 500),
        }))
        .filter((item) => item.content.length > 0)
        .slice(-5);
}

function resolvePageLabel(page) {
    if (!page) return null;
    const key = String(page).toLowerCase().replace(/^\//, '').split('/')[0];
    return PAGE_LABELS[key] || String(page);
}

function buildContextMessages({ username, page, documentContextBlock }) {
    const messages = [];

    if (username) {
        messages.push({
            role: 'system',
            content: `The user's display name is ${username}. Use it naturally when helpful.`,
        });
    }

    const pageLabel = resolvePageLabel(page);
    if (pageLabel) {
        messages.push({
            role: 'system',
            content: `User is currently on the ${pageLabel} page.`,
        });
    }

    if (documentContextBlock) {
        messages.push({
            role: 'system',
            content: documentContextBlock,
        });
    }

    return messages;
}

async function callOpenAI(messages) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        const err = new Error('OPENAI_API_KEY is not configured');
        err.code = 'AI_NOT_CONFIGURED';
        throw err;
    }

    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const controller = new AbortController();
    const timeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS) || 25000;
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                messages,
                temperature: 0.4,
                max_tokens: 600,
            }),
            signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
            const err = new Error(data?.error?.message || 'OpenAI request failed');
            err.code = 'AI_UPSTREAM_ERROR';
            err.status = response.status;
            throw err;
        }

        const reply = data?.choices?.[0]?.message?.content;
        if (!reply || !String(reply).trim()) {
            return FALLBACK_REPLY;
        }

        return sanitizeText(reply, 2000);
    } finally {
        clearTimeout(timer);
    }
}

async function chat({ userId, username, page, message, history = [] }) {
    const userMessage = sanitizeText(message, 500);
    if (!userMessage) {
        const err = new Error('Message is required.');
        err.code = 'VALIDATION_ERROR';
        throw err;
    }

    const documents = await fetchUserDocuments(userId, 20);

    if (isVaultInventoryQuestion(userMessage)) {
        return {
            reply: formatVaultListReply(documents, {
                offline: !process.env.OPENAI_API_KEY,
            }),
            source: 'vault_list',
        };
    }

    if (isDocumentSummaryQuestion(userMessage)) {
        return {
            reply: formatDocumentSummaryReply(documents),
            source: documents.length > 0 ? 'document_summary' : 'local_fallback',
        };
    }

    const documentContextBlock = buildDocumentContextFromDocs(documents, 8);
    const contextMessages = buildContextMessages({ username, page, documentContextBlock });
    const recentHistory = normalizeHistory(history);

    const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...contextMessages,
        ...recentHistory,
        { role: 'user', content: userMessage },
    ];

    try {
        const reply = await callOpenAI(messages);
        return { reply, source: 'openai' };
    } catch (err) {
        if (err.code === 'AI_NOT_CONFIGURED') {
            logger.warn('AI chat skipped: OPENAI_API_KEY not set');
            return {
                reply:
                    'CipherCampus AI is not configured on this server yet. You can still use Document Vault, Messages, and the Academic Feed from the sidebar.',
                source: 'not_configured',
            };
        }

        logger.error(
            { err: err.message, code: err.code, status: err.status },
            'AI chat failed'
        );
        return resolveFailureReply(err, userMessage, page, documents);
    }
}

module.exports = {
    chat,
    sanitizeText,
    normalizeHistory,
    SYSTEM_PROMPT,
    FALLBACK_REPLY,
};
