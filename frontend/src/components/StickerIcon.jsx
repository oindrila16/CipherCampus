import React, { memo } from 'react';
import { ReactComponent as MessageIcon } from '../assets/stickers/message.svg';
import { ReactComponent as NotificationIcon } from '../assets/stickers/notification.svg';
import { ReactComponent as DocumentIcon } from '../assets/stickers/document.svg';
import { ReactComponent as UserIcon } from '../assets/stickers/user.svg';
import { ReactComponent as SuccessIcon } from '../assets/stickers/success.svg';
import { ReactComponent as ErrorIcon } from '../assets/stickers/error.svg';
import { ReactComponent as FolderIcon } from '../assets/stickers/folder.svg';
import { ReactComponent as SecurityIcon } from '../assets/stickers/security.svg';
import '../styles/stickerIcon.css';

const ICONS = {
    message: MessageIcon,
    notification: NotificationIcon,
    document: DocumentIcon,
    user: UserIcon,
    success: SuccessIcon,
    error: ErrorIcon,
    folder: FolderIcon,
    security: SecurityIcon,
};

const LABELS = {
    message: 'Message',
    notification: 'Notification',
    document: 'Document',
    user: 'User',
    success: 'Success',
    error: 'Error',
    folder: 'Folder',
    security: 'Security',
};

const StickerIcon = ({ type, size = 20, className = '', title, decorative = false }) => {
    const Icon = ICONS[type];

    if (!Icon) {
        return null;
    }

    const classes = ['sticker-icon', `sticker-icon--${type}`, className].filter(Boolean).join(' ');

    return (
        <span
            className={classes}
            style={{ width: size, height: size }}
            role={decorative ? 'presentation' : 'img'}
            aria-hidden={decorative ? true : undefined}
            aria-label={decorative ? undefined : (title || LABELS[type])}
        >
            <Icon aria-hidden="true" focusable="false" />
        </span>
    );
};

export default memo(StickerIcon);
