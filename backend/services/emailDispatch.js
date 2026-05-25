const nodemailer = require('nodemailer');
const logger = require('../logger');

function isDevOtpConsoleMode() {
    return (
        process.env.NODE_ENV === 'development' &&
        !process.env.EMAIL_USER?.trim() &&
        process.env.OTP_DEV_CONSOLE !== 'false'
    );
}

function getTransporter() {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
}

/**
 * Send OTP email inline or via BullMQ (when USE_MAIL_QUEUE=true and REDIS_URL set).
 * When using the queue, run `npm run worker` so jobs are processed.
 */
async function dispatchOtpEmail({ to, subject, text }) {
    const from = process.env.EMAIL_USER?.trim();
    if (!from) {
        if (isDevOtpConsoleMode()) {
            logger.warn(
                { to, subject, otpPreview: text },
                '[DEV] EMAIL_USER not set: OTP was not emailed. Use the code in this log line.'
            );
            return { devConsole: true };
        }
        throw new Error('EMAIL_USER is not configured; set SMTP credentials for OTP delivery.');
    }
    const payload = { from, to, subject, text };

    if (process.env.USE_MAIL_QUEUE === 'true' && process.env.REDIS_URL) {
        const { enqueueOtpMailAndWait } = require('./mailQueue');
        await enqueueOtpMailAndWait(payload);
        return { devConsole: false };
    }

    await getTransporter().sendMail(payload);
    return { devConsole: false };
}

module.exports = { dispatchOtpEmail, getTransporter, isDevOtpConsoleMode };
