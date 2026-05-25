/**
 * Offline / quota fallback answers for CipherCampus AI helpline.
 * Used when OpenAI is unavailable so common platform questions still get help.
 */

const PAGE_TIPS = {
    dashboard: 'You are on the Dashboard: use the sidebar for Feed, Messages, Documents, and Profile.',
    feed: 'You are on the Academic Feed: create posts with tags; content is stored encrypted.',
    messages: 'You are on Messages: search for a user, start a chat, and send encrypted DMs.',
    documents: 'You are on the Document Vault: upload, organize in folders, share, and preview files.',
    profile: 'You are on Profile: update your details and profile photo (encrypted at rest).',
    reports: 'You are on Reports: submit anonymous reports for moderators to review.',
    admin: 'You are on Admin: manage users, view stats, and security overview.',
};

const TOPICS = [
    {
        test: (m) =>
            /what\s+files?\s+(do\s+)?i\s+have|files?\s+(do\s+)?i\s+have|list\s+(my\s+)?(documents?|files?|uploads?)|what(?:'s| is)\s+in\s+my\s+vault|show\s+my\s+(documents?|files?)|my\s+vault|how\s+many\s+(documents?|files?)/i.test(
                m
            ),
        reply: (_m, _page, ctx) => {
            const docs = ctx?.documents || [];
            if (docs.length === 0) {
                return (
                    'Your document vault is empty.\n\n' +
                    'Upload from **Documents** in the sidebar.'
                );
            }
            const lines = docs.map((doc, i) => {
                const folder = doc.folderName || 'Unfiled';
                return `${i + 1}. **${doc.fileName}** (${folder}): ${doc.preview}`;
            });
            return (
                `You have **${docs.length}** file(s) in your vault:\n\n` +
                lines.join('\n') +
                '\n\nOpen **Documents** for preview and sharing.'
            );
        },
    },
    {
        test: (m) => /^(hi|hello|hey|hiya|howdy|good\s+(morning|afternoon|evening))[\s!.?]*$/i.test(m),
        reply: (_m, page) => {
            const pageTip = PAGE_TIPS[page] || PAGE_TIPS.dashboard;
            return (
                'Hi! I can help with CipherCampus: documents, feed, messages, and security basics.\n\n' +
                `${pageTip}\n\n` +
                'Ask a specific question or use a suggestion below (e.g. how to upload a document).'
            );
        },
    },
    {
        test: (m) => /upload|add\s+(a\s+)?file|document\s+vault|store\s+(a\s+)?file/i.test(m),
        reply: () =>
            'To upload a document:\n' +
            '1. Open **Documents** in the sidebar.\n' +
            '2. Use the upload area (or choose file) and pick PDF, images, or other allowed types.\n' +
            '3. Optionally select a folder, or leave as Unfiled.\n' +
            '4. Files are encrypted before storage. Use **Preview** on supported types after upload.\n' +
            '5. Use **Share** to send an encrypted copy to another user.',
    },
    {
        test: (m) => /share|send\s+file|give\s+access/i.test(m),
        reply: () =>
            'To share a file:\n' +
            '1. Go to **Documents** and find your file.\n' +
            '2. Click **Share** and choose a recipient (search by username).\n' +
            '3. The vault re-encrypts the file for that user; they see it under shared documents.\n' +
            '4. They get a notification when a share is created.',
    },
    {
        test: (m) => /aes|encrypt|gcm|crypto|security|rsa|hmac/i.test(m),
        reply: () =>
            'CipherCampus uses layered protection:\n' +
            '- **Passwords:** Argon2id hashing.\n' +
            '- **Feed & profile fields:** AES-256-GCM envelopes for stored content.\n' +
            '- **Messages:** ECC-based encryption between users.\n' +
            '- **Documents:** Encrypted at rest in the vault; sharing uses recipient-specific keys.\n' +
            '- **Posts:** HMAC integrity checks detect tampering.\n' +
            'This is an academic demo: see README and ARCHITECTURE for honest limits.',
    },
    {
        test: (m) => /summar/i.test(m) && /doc|file|vault|upload/i.test(m),
        reply: (_m, _page, ctx) => {
            const docs = ctx?.documents || [];
            if (docs.length === 0) {
                return 'No documents to summarize yet. Upload files under **Documents** first.';
            }
            const lines = docs.slice(0, 8).map((doc, i) => {
                const folder = doc.folderName ? ` · ${doc.folderName}` : '';
                return `${i + 1}. **${doc.fileName}**${folder}: ${doc.preview}`;
            });
            return (
                'Recent documents (by filename; contents stay encrypted):\n\n' +
                lines.join('\n') +
                '\n\nOpen **Documents** to preview full files.'
            );
        },
    },
    {
        test: (m) => /message|chat|dm|conversation/i.test(m),
        reply: () =>
            'Messaging:\n' +
            '1. Open **Messages** from the sidebar.\n' +
            '2. Search for a person and start a conversation.\n' +
            '3. Type in the composer: **Enter** sends, **Shift+Enter** adds a new line.\n' +
            '4. Message payloads use ECC encryption; integrity is verified where implemented.',
    },
    {
        test: (m) => /feed|post|tag/i.test(m),
        reply: () =>
            'Academic Feed:\n' +
            '1. Open **Feed** from the sidebar.\n' +
            '2. Create a post with optional **tags**.\n' +
            '3. Filter the list by tag chips.\n' +
            '4. Edit or delete your own posts; content is stored encrypted with integrity metadata.',
    },
    {
        test: (m) => /login|otp|register|session|password/i.test(m),
        reply: () =>
            'Account & login:\n' +
            '1. **Register** with username, email, and password.\n' +
            '2. **Login** sends a one-time code to your email (or dev terminal if SMTP is not set).\n' +
            '3. Sessions last about one hour: check the sidebar timer.\n' +
            '4. Use **Log out** when finished on a shared computer.',
    },
    {
        test: (m) => /notif|bell|alert/i.test(m),
        reply: () =>
            'Notifications:\n' +
            '- The bell icon shows new **messages** and **document shares**.\n' +
            '- Open the panel to jump to the relevant page.\n' +
            '- Use **Mark all read** to clear unread counts.',
    },
    {
        test: (m) => /folder|organize|unfiled/i.test(m),
        reply: () =>
            'Document folders:\n' +
            '1. In **Documents**, create folders (course/topic names).\n' +
            '2. Upload into a folder or move files from Unfiled.\n' +
            '3. Folder chips filter what you see in the vault list.',
    },
    {
        test: (m) => /help|how\s+do\s+i|how\s+to|what\s+is/i.test(m),
        reply: (m, page) => {
            const pageTip = PAGE_TIPS[page] || PAGE_TIPS.dashboard;
            return (
                'CipherCampus AI (offline mode): platform tips:\n' +
                `- ${pageTip}\n` +
                '- **Documents:** upload, folders, share, preview.\n' +
                '- **Messages:** encrypted DMs between users.\n' +
                '- **Feed:** tagged academic posts.\n' +
                '- **Profile:** encrypted profile fields and avatar.\n' +
                'Ask something specific (e.g. "How do I upload a document?") for step-by-step help.'
            );
        },
    },
];

function tryLocalHelplineReply(message, page, context = {}) {
    const text = String(message || '').trim();
    if (!text) return null;

    const pageKey = String(page || 'dashboard')
        .toLowerCase()
        .replace(/^\//, '')
        .split('/')[0] || 'dashboard';

    for (const topic of TOPICS) {
        if (topic.test(text)) {
            const body = topic.reply(text, pageKey, context);
            return typeof body === 'string' ? body : null;
        }
    }

    const pageTip = PAGE_TIPS[pageKey] || PAGE_TIPS.dashboard;
    return (
        'I can help with CipherCampus features in built-in help mode.\n\n' +
        `${pageTip}\n\n` +
        'Try: "How do I upload a document?", "How to share files?", or "Explain AES encryption simply".'
    );
}

module.exports = { tryLocalHelplineReply, PAGE_TIPS };
