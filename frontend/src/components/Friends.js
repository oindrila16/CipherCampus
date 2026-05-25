import React, { useCallback, useEffect, useState } from 'react';
import { friendAPI } from '../services/api';
import { getApiErrorMessage } from '../utils/apiError';
import UserAvatar from './UserAvatar';
import '../styles/friends-page.css';

const Friends = () => {
    const [tab, setTab] = useState('friends');
    const [friends, setFriends] = useState([]);
    const [incoming, setIncoming] = useState([]);
    const [outgoing, setOutgoing] = useState([]);
    const [discover, setDiscover] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const loadAll = useCallback(async () => {
        try {
            setLoading(true);
            const [fRes, inRes, outRes, dRes] = await Promise.all([
                friendAPI.listFriends(),
                friendAPI.listIncoming(),
                friendAPI.listOutgoing(),
                friendAPI.discover(),
            ]);
            setFriends(fRes.data || []);
            setIncoming(inRes.data || []);
            setOutgoing(outRes.data || []);
            setDiscover(dRes.data || []);
            setError('');
        } catch (err) {
            setError(getApiErrorMessage(err, 'Failed to load friends'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    const flash = (msg) => {
        setSuccess(msg);
        setTimeout(() => setSuccess(''), 4000);
    };

    const handleSendRequest = async (userId) => {
        setError('');
        try {
            await friendAPI.sendRequest(userId);
            flash('Friend request sent.');
            await loadAll();
        } catch (err) {
            setError(getApiErrorMessage(err, 'Could not send request'));
        }
    };

    const handleAccept = async (id) => {
        setError('');
        try {
            await friendAPI.acceptRequest(id);
            flash('You are now friends.');
            await loadAll();
        } catch (err) {
            setError(getApiErrorMessage(err, 'Could not accept request'));
        }
    };

    const handleDecline = async (id) => {
        setError('');
        try {
            await friendAPI.declineRequest(id);
            flash('Request declined.');
            await loadAll();
        } catch (err) {
            setError(getApiErrorMessage(err, 'Could not decline request'));
        }
    };

    const handleRemove = async (userId, name) => {
        if (!window.confirm(`Remove ${name} from your friends?`)) return;
        setError('');
        try {
            await friendAPI.removeFriend(userId);
            flash('Friend removed.');
            await loadAll();
        } catch (err) {
            setError(getApiErrorMessage(err, 'Could not remove friend'));
        }
    };

    const incomingCount = incoming.length;

    return (
        <div className="friends-page">
            <header className="friends-page__header card-surface">
                <h1>Friends</h1>
                <p>
                    Send requests like social networks. Posts marked <strong>Friends only</strong> are
                    visible to you and your friends, not the whole campus.
                </p>
            </header>

            <div className="friends-tabs card-surface">
                <button
                    type="button"
                    className={`friends-tab ${tab === 'friends' ? 'is-active' : ''}`}
                    onClick={() => setTab('friends')}
                >
                    My friends ({friends.length})
                </button>
                <button
                    type="button"
                    className={`friends-tab ${tab === 'requests' ? 'is-active' : ''}`}
                    onClick={() => setTab('requests')}
                >
                    Requests
                    {incomingCount > 0 && (
                        <span className="friends-tab__badge">{incomingCount}</span>
                    )}
                </button>
                <button
                    type="button"
                    className={`friends-tab ${tab === 'find' ? 'is-active' : ''}`}
                    onClick={() => setTab('find')}
                >
                    Find people
                </button>
            </div>

            {success && (
                <div className="success" role="status">
                    {success}
                </div>
            )}
            {error && (
                <div className="error" role="alert">
                    {error}
                </div>
            )}

            {loading && <p className="loading-text">Loading…</p>}

            {!loading && tab === 'friends' && (
                <section className="friends-panel card-surface">
                    {friends.length === 0 ? (
                        <p className="muted-text">No friends yet. Use Find people to send requests.</p>
                    ) : (
                        <ul className="friends-list">
                            {friends.map((f) => (
                                <li key={f.id} className="friends-list__item">
                                    <UserAvatar userId={f.id} label={f.username} size={40} />
                                    <div className="friends-list__meta">
                                        <strong>{f.username}</strong>
                                        {f.friendsSince && (
                                            <small>
                                                Friends since{' '}
                                                {new Date(f.friendsSince).toLocaleDateString()}
                                            </small>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        className="friends-btn friends-btn--muted"
                                        onClick={() => handleRemove(f.id, f.username)}
                                    >
                                        Unfriend
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {!loading && tab === 'requests' && (
                <section className="friends-panel card-surface">
                    <h3>Incoming</h3>
                    {incoming.length === 0 ? (
                        <p className="muted-text">No pending requests.</p>
                    ) : (
                        <ul className="friends-list">
                            {incoming.map((r) => (
                                <li key={r.id} className="friends-list__item">
                                    <UserAvatar
                                        userId={r.from.id}
                                        label={r.from.username}
                                        size={40}
                                    />
                                    <div className="friends-list__meta">
                                        <strong>{r.from.username}</strong>
                                        <small>wants to be friends</small>
                                    </div>
                                    <button
                                        type="button"
                                        className="friends-btn"
                                        onClick={() => handleAccept(r.id)}
                                    >
                                        Accept
                                    </button>
                                    <button
                                        type="button"
                                        className="friends-btn friends-btn--muted"
                                        onClick={() => handleDecline(r.id)}
                                    >
                                        Decline
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    <h3 className="friends-panel__sub">Sent</h3>
                    {outgoing.length === 0 ? (
                        <p className="muted-text">No outgoing requests.</p>
                    ) : (
                        <ul className="friends-list">
                            {outgoing.map((r) => (
                                <li key={r.id} className="friends-list__item">
                                    <UserAvatar userId={r.to.id} label={r.to.username} size={40} />
                                    <div className="friends-list__meta">
                                        <strong>{r.to.username}</strong>
                                        <small>Request pending</small>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {!loading && tab === 'find' && (
                <section className="friends-panel card-surface">
                    <p className="muted-text friends-find-hint">
                        Everyone on this server who is not already your friend.
                    </p>
                    {discover.length === 0 ? (
                        <p className="muted-text">No users to discover.</p>
                    ) : (
                        <ul className="friends-list">
                            {discover.map((u) => (
                                <li key={u.id} className="friends-list__item">
                                    <UserAvatar userId={u.id} label={u.username} size={40} />
                                    <div className="friends-list__meta">
                                        <strong>{u.username}</strong>
                                    </div>
                                    {u.requestPending ? (
                                        <span className="friends-pending-label">Pending</span>
                                    ) : (
                                        <button
                                            type="button"
                                            className="friends-btn"
                                            onClick={() => handleSendRequest(u.id)}
                                        >
                                            Add friend
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </div>
    );
};

export default Friends;
