import React, { useState, useEffect, useCallback } from 'react';
import { documentAPI, messageAPI } from '../services/api';
import { getApiErrorMessage } from '../utils/apiError';
import StickerIcon from './StickerIcon';

function previewKind(fileName) {
    const lower = (fileName || '').toLowerCase();
    if (lower.endsWith('.pdf')) return 'pdf';
    if (/\.(png|jpe?g|gif|webp)$/.test(lower)) return 'image';
    return null;
}

const Documents = () => {
    const [documents, setDocuments] = useState([]);
    const [folders, setFolders] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadFolderId, setUploadFolderId] = useState('');
    const [sharePick, setSharePick] = useState({});
    const [movePick, setMovePick] = useState({});
    const [preview, setPreview] = useState(null);
    const [selectedView, setSelectedView] = useState('all');
    const [searchInput, setSearchInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [newFolderName, setNewFolderName] = useState('');
    const [creatingFolder, setCreatingFolder] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState('');

    useEffect(() => {
        return () => {
            if (preview?.url) URL.revokeObjectURL(preview.url);
        };
    }, [preview]);

    const closePreview = () => setPreview(null);

    useEffect(() => {
        const t = setTimeout(() => setSearchQuery(searchInput), 350);
        return () => clearTimeout(t);
    }, [searchInput]);

    const loadDirectory = useCallback(async () => {
        try {
            const res = await messageAPI.getAllUsers();
            setAllUsers(res.data);
        } catch (err) {
            console.error(err);
        }
    }, []);

    const loadFolders = useCallback(async () => {
        try {
            const res = await documentAPI.listFolders();
            setFolders(res.data);
        } catch (err) {
            console.error(err);
        }
    }, []);

    const docQueryParams = useCallback(() => {
        const params = {};
        if (selectedView === 'unfiled') params.folder = 'unfiled';
        else if (selectedView === 'shared') params.folder = 'shared';
        else if (selectedView !== 'all') params.folder = String(selectedView);
        if (searchQuery.trim()) params.q = searchQuery.trim();
        return params;
    }, [selectedView, searchQuery]);

    const loadDocuments = useCallback(async () => {
        try {
            setLoading(true);
            const response = await documentAPI.getAll(docQueryParams());
            setDocuments(response.data);
            setError('');
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to load documents'));
        } finally {
            setLoading(false);
        }
    }, [docQueryParams]);

    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    useEffect(() => {
        loadFolders();
        loadDirectory();
    }, [loadFolders, loadDirectory]);

    const handleFileSelect = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            setError('Please select a file');
            return;
        }

        const formData = new FormData();
        formData.append('document', selectedFile);
        if (uploadFolderId) {
            formData.append('folderId', uploadFolderId);
        }

        try {
            setUploading(true);
            setUploadSuccess('');
            await documentAPI.upload(formData);
            const uploadedName = selectedFile.name;
            setSelectedFile(null);
            const fileInput = document.getElementById('fileInput');
            if (fileInput) fileInput.value = '';
            if (selectedView === 'shared') {
                setSelectedView('all');
            }
            await loadDocuments();
            await loadFolders();
            setError('');
            setUploadSuccess(`"${uploadedName}" uploaded and encrypted. Showing All documents.`);
        } catch (err) {
            setUploadSuccess('');
            setError(getApiErrorMessage(err, 'Failed to upload document'));
        } finally {
            setUploading(false);
        }
    };

    const handleCreateFolder = async (e) => {
        e.preventDefault();
        const name = newFolderName.trim();
        if (!name) return;
        setCreatingFolder(true);
        setError('');
        try {
            const res = await documentAPI.createFolder(name);
            const folderId = res.data?.id;
            setNewFolderName('');
            await loadFolders();
            if (folderId != null) {
                setUploadFolderId(String(folderId));
                setSelectedView(String(folderId));
            }
            setUploadSuccess(`Folder "${name}" created. You can upload into it below.`);
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to create folder'));
        } finally {
            setCreatingFolder(false);
        }
    };

    const handleDeleteFolder = async (folderId, folderLabel) => {
        if (!window.confirm(`Delete folder “${folderLabel}”? Files inside will move to Unfiled.`)) return;
        try {
            await documentAPI.deleteFolder(folderId);
            if (String(selectedView) === String(folderId)) {
                setSelectedView('all');
            }
            await loadFolders();
            await loadDocuments();
            setError('');
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to delete folder'));
        }
    };

    const handleMoveDocument = async (docId) => {
        const raw = movePick[docId];
        const folderId = raw === '' || raw === undefined ? null : parseInt(raw, 10);
        try {
            await documentAPI.moveToFolder(docId, folderId);
            setMovePick((p) => {
                const next = { ...p };
                delete next[docId];
                return next;
            });
            setError('');
            await loadDocuments();
            await loadFolders();
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to move file'));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this document?')) {
            try {
                await documentAPI.delete(id);
                await loadDocuments();
                setError('');
            } catch (err) {
                setError(getApiErrorMessage(err, 'Failed to delete document'));
            }
        }
    };

    const handleRevokeShare = async (shareId) => {
        if (!window.confirm('Remove this file from your shared list? The owner keeps their copy.')) return;
        try {
            await documentAPI.revokeShare(shareId);
            await loadDocuments();
            setError('');
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to remove share'));
        }
    };

    const handleShare = async (docId) => {
        const raw = sharePick[docId];
        const userId = parseInt(raw, 10);
        if (!userId) {
            setError('Choose someone to share with.');
            return;
        }
        try {
            await documentAPI.share(docId, userId);
            setSharePick((p) => ({ ...p, [docId]: '' }));
            setError('');
            await loadDocuments();
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to share document'));
        }
    };

    const handleDownload = async (id, fileName) => {
        try {
            setError('');
            const response = await documentAPI.download(id);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to download document'));
        }
    };

    const handlePreview = async (doc) => {
        const kind = previewKind(doc.file_name);
        if (!kind) {
            setError('Preview is available for PDF and image files only.');
            return;
        }
        try {
            setError('');
            const response = await documentAPI.download(doc.id);
            const blob = new Blob([response.data]);
            const url = window.URL.createObjectURL(blob);
            setPreview({ url, kind, title: doc.file_name });
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to open preview'));
        }
    };

    return (
        <div className="documents-container">
            <div className="documents-header">
                <h1>Secure Document Vault</h1>
                <p>Upload files encrypted for your account; share with peers using a recipient-specific re-encrypted copy.</p>
            </div>

            <div className="vault-folder-bar card-surface">
                <div className="vault-folder-bar-row">
                    <span className="vault-folder-bar-label">Browse</span>
                    <p className="vault-browse-help">
                        <strong>All</strong>: your uploads plus files others shared with you.{' '}
                        <strong>Unfiled</strong>: your files not in any folder.{' '}
                        <strong>Shared with you</strong>: only files teammates sent you (not your uploads).
                    </p>
                    <div className="vault-folder-chips">
                        <button
                            type="button"
                            className={`vault-folder-chip ${selectedView === 'all' ? 'is-active' : ''}`}
                            onClick={() => setSelectedView('all')}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            className={`vault-folder-chip ${selectedView === 'unfiled' ? 'is-active' : ''}`}
                            onClick={() => setSelectedView('unfiled')}
                        >
                            Unfiled
                        </button>
                        <button
                            type="button"
                            className={`vault-folder-chip ${selectedView === 'shared' ? 'is-active' : ''}`}
                            onClick={() => setSelectedView('shared')}
                        >
                            Shared with you
                        </button>
                        {folders.map((f) => (
                            <span key={f.id} className="vault-folder-chip-wrap">
                                <button
                                    type="button"
                                    className={`vault-folder-chip ${String(selectedView) === String(f.id) ? 'is-active' : ''}`}
                                    onClick={() => setSelectedView(String(f.id))}
                                >
                                    <StickerIcon type="folder" size={16} className="sticker-icon--badge" decorative /> {f.name}
                                </button>
                                <button
                                    type="button"
                                    className="vault-folder-delete"
                                    title={`Delete folder ${f.name}`}
                                    aria-label={`Delete folder ${f.name}`}
                                    onClick={() => handleDeleteFolder(f.id, f.name)}
                                >
                                    <StickerIcon type="error" size={14} className="sticker-icon--inline-only" decorative />
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
                <div className="vault-search-row">
                    <label htmlFor="vault-search" className="sr-only">
                        Search by file name
                    </label>
                    <input
                        id="vault-search"
                        type="search"
                        className="vault-search-input"
                        placeholder="Search by file name…"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        autoComplete="off"
                    />
                </div>
            </div>

            <section className="vault-create-folder card-surface" aria-labelledby="vault-create-folder-title">
                <h3 id="vault-create-folder-title">Create folder</h3>
                <p className="vault-create-folder-hint">
                    Group your files by course or topic. New uploads can be saved into a folder from the upload form below.
                </p>
                <form className="vault-new-folder-form" onSubmit={handleCreateFolder}>
                    <label htmlFor="vault-new-folder-name" className="sr-only">
                        New folder name
                    </label>
                    <input
                        id="vault-new-folder-name"
                        type="text"
                        placeholder="Folder name (e.g. CSE 447)"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        maxLength={255}
                    />
                    <button type="submit" className="vault-add-folder-btn" disabled={creatingFolder || !newFolderName.trim()}>
                        {creatingFolder ? 'Creating…' : '+ Create folder'}
                    </button>
                </form>
            </section>

            <div className="upload-section card-surface">
                <h3>Upload New Document</h3>
                <form onSubmit={handleUpload}>
                    <label htmlFor="fileInput" className="vault-file-label">
                        Choose file
                    </label>
                    <input
                        type="file"
                        id="fileInput"
                        onChange={handleFileSelect}
                        accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png,.gif,.webp"
                    />
                    {selectedFile && (
                        <p className="vault-file-selected">
                            Selected: <strong>{selectedFile.name}</strong> ({Math.round(selectedFile.size / 1024)} KB)
                        </p>
                    )}
                    <div className="vault-upload-folder-row">
                        <label htmlFor="upload-folder">Save to folder</label>
                        <select
                            id="upload-folder"
                            value={uploadFolderId}
                            onChange={(e) => setUploadFolderId(e.target.value)}
                        >
                            <option value="">Unfiled</option>
                            {folders.map((f) => (
                                <option key={f.id} value={f.id}>
                                    {f.name}
                                </option>
                            ))}
                        </select>
                        {folders.length === 0 && (
                            <p className="vault-upload-folder-note">
                                No folders yet. Use <strong>Create folder</strong> above, then pick it here.
                            </p>
                        )}
                    </div>
                    <button type="submit" disabled={uploading || !selectedFile}>
                        {uploading ? 'Encrypting & Uploading...' : 'Upload (encrypted)'}
                    </button>
                </form>
                {uploadSuccess && (
                    <div className="success" role="status">
                        {uploadSuccess}
                    </div>
                )}
                {error && (
                    <div className="error" role="alert">
                        {error}
                    </div>
                )}
            </div>

            <div className="documents-list">
                <h3>Your documents</h3>
                {loading && <div className="loading">Loading documents...</div>}

                {documents.length === 0 && !loading && (
                    <div className="no-documents">
                        <p>
                            {selectedView === 'shared'
                                ? 'No files shared with you yet.'
                                : selectedView === 'unfiled'
                                  ? 'No unfiled documents. Upload below or move files out of folders.'
                                  : 'No documents in this view.'}
                        </p>
                        <p>
                            {selectedView === 'shared'
                                ? 'Your own uploads appear under All or Unfiled.'
                                : 'Choose a file above, then click Upload (encrypted).'}
                        </p>
                    </div>
                )}

                <div className="documents-grid">
                    {documents.map((doc) => (
                        <div
                            key={`${doc.access}-${doc.id}-${doc.shareId ?? 'o'}`}
                            className="document-card"
                        >
                            <div className="document-icon">
                                <StickerIcon type="document" size={22} className="sticker-icon--inline-only" decorative />
                            </div>
                            <div className="document-info">
                                <h4>{doc.file_name}</h4>
                                <small>Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}</small>
                                <div className={`doc-access-badge ${doc.access === 'shared' ? 'doc-access-shared' : 'doc-access-owned'}`}>
                                    {doc.access === 'shared' ? 'Shared with you' : 'Owned by you'}
                                </div>
                                {doc.access === 'owned' && doc.folderName && (
                                    <div className="doc-folder-badge"><StickerIcon type="folder" size={16} className="sticker-icon--badge" decorative /> {doc.folderName}</div>
                                )}
                                <div className="security-badge"><StickerIcon type="security" size={16} className="sticker-icon--badge" decorative /> AES-GCM envelope + HMAC</div>
                            </div>
                            <div className="document-actions">
                                {previewKind(doc.file_name) && (
                                    <button
                                        type="button"
                                        onClick={() => handlePreview(doc)}
                                        className="preview-btn"
                                    >
                                        Preview
                                    </button>
                                )}
                                <button type="button" onClick={() => handleDownload(doc.id, doc.file_name)} className="download-btn">
                                    Download
                                </button>
                                {doc.access === 'owned' && (
                                    <>
                                        <div className="document-move-row">
                                            <label htmlFor={`move-${doc.id}`} className="sr-only">
                                                Move to folder
                                            </label>
                                            <select
                                                id={`move-${doc.id}`}
                                                value={
                                                    movePick[doc.id] !== undefined
                                                        ? movePick[doc.id]
                                                        : doc.folderId != null
                                                          ? String(doc.folderId)
                                                          : ''
                                                }
                                                onChange={(e) =>
                                                    setMovePick((p) => ({ ...p, [doc.id]: e.target.value }))
                                                }
                                            >
                                                <option value="">Unfiled</option>
                                                {folders.map((f) => (
                                                    <option key={f.id} value={f.id}>
                                                        {f.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                className="move-folder-btn"
                                                onClick={() => handleMoveDocument(doc.id)}
                                            >
                                                Move
                                            </button>
                                        </div>
                                        <div className="document-share-row">
                                            <label htmlFor={`share-${doc.id}`} className="sr-only">Share with</label>
                                            <select
                                                id={`share-${doc.id}`}
                                                value={sharePick[doc.id] || ''}
                                                onChange={(e) =>
                                                    setSharePick((p) => ({ ...p, [doc.id]: e.target.value }))
                                                }
                                            >
                                                <option value="">Share with…</option>
                                                {allUsers.map((u) => (
                                                    <option key={u.id} value={u.id}>{u.username}</option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                className="share-btn"
                                                disabled={!sharePick[doc.id]}
                                                onClick={() => handleShare(doc.id)}
                                            >
                                                Share
                                            </button>
                                        </div>
                                        <button type="button" onClick={() => handleDelete(doc.id)} className="delete-btn">
                                            Delete
                                        </button>
                                    </>
                                )}
                                {doc.access === 'shared' && doc.shareId && (
                                    <button
                                        type="button"
                                        className="revoke-share-btn"
                                        onClick={() => handleRevokeShare(doc.shareId)}
                                    >
                                        Remove from my list
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="security-info">
                <h4>How sharing works</h4>
                <ul>
                    <li>Your uploads are encrypted for your RSA public key (hybrid envelope).</li>
                    <li>Sharing re-encrypts a copy for the recipient’s public key on the server (owner session required).</li>
                    <li>HMAC is verified before creating a shared copy.</li>
                </ul>
            </div>

            {preview && (
                <div
                    className="doc-preview-backdrop"
                    role="presentation"
                    onClick={closePreview}
                >
                    <div
                        className="doc-preview-modal card-surface"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Document preview"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="doc-preview-head">
                            <h4>{preview.title}</h4>
                            <button type="button" className="doc-preview-close" onClick={closePreview} aria-label="Close preview">
                                <StickerIcon type="error" size={16} className="sticker-icon--inline-only" decorative />
                            </button>
                        </div>
                        <div className="doc-preview-body">
                            {preview.kind === 'pdf' ? (
                                <iframe title={preview.title} src={preview.url} className="doc-preview-frame" />
                            ) : (
                                <img src={preview.url} alt="" className="doc-preview-img" />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Documents;
