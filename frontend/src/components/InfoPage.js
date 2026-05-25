import React from 'react';
import { Link, useParams } from 'react-router-dom';
import SiteFooter from './SiteFooter';

const PAGES = {
    privacy: {
        title: 'Privacy Policy',
        intro: 'How CipherCampus handles your academic data.',
        sections: [
            {
                heading: 'What we collect',
                body: 'Account details (username, email), encrypted profile and feed content, document metadata, and session information needed to keep you signed in securely.',
            },
            {
                heading: 'How we protect data',
                body: 'Passwords are hashed with Argon2id. Sensitive payloads use AES-GCM envelopes. Documents and messages are stored encrypted at rest. We do not sell your data.',
            },
            {
                heading: 'Your choices',
                body: 'You can update your profile, remove your avatar, and sign out at any time. Contact your institution admin for account deletion requests.',
            },
        ],
    },
    terms: {
        title: 'Terms of Use',
        intro: 'Rules for using the CipherCampus academic platform.',
        sections: [
            {
                heading: 'Acceptable use',
                body: 'Use CipherCampus for lawful academic collaboration only. Do not upload malware, harass others, or attempt to break encryption or access controls.',
            },
            {
                heading: 'Academic integrity',
                body: 'You are responsible for following your school’s honor code. AI study help is a guide; verify answers and cite sources appropriately.',
            },
            {
                heading: 'Service availability',
                body: 'We aim for reliable uptime but do not guarantee uninterrupted access. Features may change as the platform improves.',
            },
        ],
    },
    help: {
        title: 'Help & Support',
        intro: 'Quick answers for getting started.',
        sections: [
            {
                heading: 'Create an account',
                body: 'Go to Register, choose a username and password, then verify the email OTP sent to your inbox. Check spam if you do not see it within a few minutes.',
            },
            {
                heading: 'After you log in',
                body: 'Use the Academic Feed for posts, Messages for encrypted DMs, and Documents for your encrypted vault. Use folders and sharing to organize coursework.',
            },
            {
                heading: 'AI Academic Helpline',
                body: 'Tap the AI Help button when signed in for platform tips and study guidance. Set OPENAI_API_KEY on the server for full AI responses.',
            },
            {
                heading: 'Need more help?',
                body: 'Contact your course administrator or IT support. For technical issues, include your browser, steps to reproduce, and any error message you see.',
            },
        ],
    },
};

const InfoPage = () => {
    const { page } = useParams();
    const content = PAGES[page];

    if (!content) {
        return (
            <div className="info-page auth-page">
                <div className="auth-page__scrim" aria-hidden="true" />
                <div className="info-page__card">
                    <h1>Page not found</h1>
                    <p>This help topic does not exist.</p>
                    <Link to="/login" className="info-page__back">Back to login</Link>
                </div>
                <SiteFooter variant="auth" />
            </div>
        );
    }

    return (
        <div className="info-page auth-page">
            <div className="auth-page__scrim" aria-hidden="true" />
            <div className="info-page__card">
                <Link to="/login" className="info-page__back">
                    ← Back to login
                </Link>
                <h1>{content.title}</h1>
                <p className="info-page__intro">{content.intro}</p>
                {content.sections.map((section) => (
                    <section key={section.heading} className="info-page__section">
                        <h2>{section.heading}</h2>
                        <p>{section.body}</p>
                    </section>
                ))}
                <div className="info-page__actions">
                    <Link to="/register" className="info-page__btn info-page__btn--primary">
                        Create account
                    </Link>
                    <Link to="/login" className="info-page__btn info-page__btn--ghost">
                        Sign in
                    </Link>
                </div>
            </div>
            <SiteFooter variant="auth" />
        </div>
    );
};

export default InfoPage;
