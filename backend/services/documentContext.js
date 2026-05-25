const db = require('../config/database');

const PREVIEW_LIMIT = 120;

function inferPreviewFromFileName(fileName) {
    const lower = String(fileName || '').toLowerCase();
    const base = lower.replace(/\.[^.]+$/, '');

    if (/note|lecture|slide|chapter|unit/.test(base)) {
        return 'likely course notes or lecture material';
    }
    if (/summary|summar/.test(base)) {
        return 'likely a summary document';
    }
    if (/assignment|homework|hw|lab/.test(base)) {
        return 'likely assignment or lab material';
    }
    if (/encrypt|crypto|security|aes|rsa|hmac/.test(base)) {
        return 'likely security or cryptography related';
    }
    if (/ai|ml|machine.?learning|neural/.test(base)) {
        return 'likely AI or machine learning related';
    }
    if (lower.endsWith('.pdf')) {
        return 'PDF document in your vault';
    }
    if (/\.(doc|docx)$/.test(lower)) {
        return 'Word document in your vault';
    }
    if (/\.(txt|md)$/.test(lower)) {
        return 'text document in your vault';
    }
    if (/\.(png|jpe?g|gif|webp)$/.test(lower)) {
        return 'image file in your vault';
    }
    return 'encrypted file (content not exposed to AI)';
}

function truncatePreview(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    if (clean.length <= PREVIEW_LIMIT) return clean;
    return `${clean.slice(0, PREVIEW_LIMIT - 1)}…`;
}

async function fetchUserDocuments(userId, limit = 20) {
    const [rows] = await db.query(
        `SELECT d.file_name, d.uploaded_at, f.name AS folder_name
         FROM documents d
         LEFT JOIN document_folders f ON f.id = d.folder_id
         WHERE d.user_id = ?
         ORDER BY d.uploaded_at DESC
         LIMIT ?`,
        [userId, limit]
    );

    return rows.map((row) => ({
        fileName: row.file_name,
        folderName: row.folder_name || null,
        uploadedAt: row.uploaded_at,
        preview: inferPreviewFromFileName(row.file_name),
    }));
}

/** @deprecated use fetchUserDocuments */
async function fetchRecentDocuments(userId, limit = 3) {
    return fetchUserDocuments(userId, limit);
}

function isVaultInventoryQuestion(message) {
    const m = String(message || '').trim();
    return (
        /what\s+files?\s+(do\s+)?i\s+have/i.test(m) ||
        /files?\s+(do\s+)?i\s+have/i.test(m) ||
        /list\s+(my\s+)?(documents?|files?|uploads?)/i.test(m) ||
        /what(?:'s| is)\s+in\s+my\s+vault/i.test(m) ||
        /my\s+vault/i.test(m) ||
        /show\s+my\s+(documents?|files?|uploads?)/i.test(m) ||
        /recent\s+uploads?/i.test(m) ||
        /how\s+many\s+(documents?|files?)/i.test(m)
    );
}

function isDocumentSummaryQuestion(message) {
    return /summar/i.test(String(message || '')) && /doc|file|vault|upload/i.test(String(message || ''));
}

function formatVaultListReply(docs, { offline = false } = {}) {
    if (!docs || docs.length === 0) {
        return (
            'Your document vault is empty.\n\n' +
            'Upload from **Documents** in the sidebar (PDF, images, and other allowed types).'
        );
    }

    const lines = docs.map((doc, i) => {
        const folder = doc.folderName ? doc.folderName : 'Unfiled';
        const date = doc.uploadedAt
            ? new Date(doc.uploadedAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
              })
            : '';
        const datePart = date ? ` · ${date}` : '';
        return `${i + 1}. **${doc.fileName}** (${folder}${datePart})\n   ${doc.preview}`;
    });

    const modeNote = offline
        ? ' (from your vault; file contents stay encrypted on the server)'
        : '';
    return (
        `You have **${docs.length}** file(s) in your vault${modeNote}:\n\n` +
        lines.join('\n\n') +
        '\n\nOpen **Documents** to preview, share, or organize into folders.'
    );
}

function formatDocumentSummaryReply(docs) {
    if (!docs || docs.length === 0) {
        return (
            'You have no documents to summarize yet.\n\n' +
            'Upload files under **Documents**, then ask again.'
        );
    }

    const shown = docs.slice(0, 8);
    const lines = shown.map((doc, i) => {
        const folder = doc.folderName ? ` · ${doc.folderName}` : '';
        return `${i + 1}. **${doc.fileName}**${folder}: ${doc.preview}`;
    });

    const more =
        docs.length > shown.length
            ? `\n\n(+ ${docs.length - shown.length} older file(s) not listed here)`
            : '';

    return (
        'Summary from your recent uploads (titles only; contents are encrypted and not read by AI):\n\n' +
        lines.join('\n') +
        more +
        '\n\nFor full text, open a file in **Documents** and use **Preview** where supported.'
    );
}

function buildDocumentContextFromDocs(docs, limit = 8) {
    const shown = (docs || []).slice(0, limit);
    if (shown.length === 0) {
        return 'User documents:\n- (none uploaded yet)';
    }

    const lines = shown.map((doc) => {
        const folder = doc.folderName ? `, folder: ${doc.folderName}` : '';
        return `- ${doc.fileName}${folder}: ${doc.preview}`;
    });

    return `User documents (newest first, up to ${limit}):\n${lines.join('\n')}`;
}

async function buildDocumentContextBlock(userId, limit = 8) {
    const docs = await fetchUserDocuments(userId, limit);
    return buildDocumentContextFromDocs(docs, limit);
}

module.exports = {
    fetchUserDocuments,
    fetchRecentDocuments,
    buildDocumentContextFromDocs,
    buildDocumentContextBlock,
    inferPreviewFromFileName,
    truncatePreview,
    isVaultInventoryQuestion,
    isDocumentSummaryQuestion,
    formatVaultListReply,
    formatDocumentSummaryReply,
};
