const aiService = require('../services/aiService');
const logger = require('../logger');

const chat = async (req, res) => {
    try {
        const message = aiService.sanitizeText(req.body?.message, 500);
        if (!message) {
            return res.status(400).json({ error: 'Message is required (max 500 characters).' });
        }

        const page = req.body?.context?.page || null;
        const history = aiService.normalizeHistory(req.body?.history);

        const { reply, source } = await aiService.chat({
            userId: req.user.id,
            username: req.user.username,
            page,
            message,
            history,
        });

        return res.json({ reply, source: source || 'openai' });
    } catch (err) {
        logger.error({ err: err.message }, 'aiController.chat');
        return res.status(500).json({
            reply: aiService.FALLBACK_REPLY,
            error: 'Failed to process AI request.',
        });
    }
};

module.exports = { chat };
