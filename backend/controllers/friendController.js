const db = require('../config/database');
const { usernameFromRow } = require('../utils/usernameDisplay');
const { notify } = require('../services/notificationService');
const { getAcceptedFriendIds } = require('../services/friendService');

function mapUserRow(row) {
    return {
        id: Number(row.id),
        username: usernameFromRow(row.encrypted_username, row.id),
    };
}

async function getExistingPair(requesterId, recipientId) {
    const [rows] = await db.query(
        `SELECT * FROM friend_requests
         WHERE (requester_id = ? AND recipient_id = ?)
            OR (requester_id = ? AND recipient_id = ?)
         LIMIT 1`,
        [requesterId, recipientId, recipientId, requesterId]
    );
    return rows[0] || null;
}

const sendRequest = async (req, res) => {
    try {
        const recipientId = parseInt(req.body.userId, 10);
        const requesterId = Number(req.user.id);

        if (!recipientId || Number.isNaN(recipientId)) {
            return res.status(400).json({ error: 'userId is required.' });
        }
        if (recipientId === requesterId) {
            return res.status(400).json({ error: 'You cannot send a friend request to yourself.' });
        }

        const [target] = await db.query('SELECT id FROM users WHERE id = ?', [recipientId]);
        if (target.length === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const existing = await getExistingPair(requesterId, recipientId);
        if (existing) {
            if (existing.status === 'accepted') {
                return res.status(400).json({ error: 'You are already friends with this user.' });
            }
            if (existing.status === 'pending') {
                if (Number(existing.requester_id) === requesterId) {
                    return res.status(400).json({ error: 'Friend request already sent.' });
                }
                return res.status(400).json({
                    error: 'This user already sent you a request. Check incoming requests.',
                });
            }
            if (existing.status === 'declined') {
                await db.query(
                    `UPDATE friend_requests SET status = 'pending', requester_id = ?, recipient_id = ?, updated_at = NOW()
                     WHERE id = ?`,
                    [requesterId, recipientId, existing.id]
                );
                const [meRow] = await db.query(
                    'SELECT encrypted_username FROM users WHERE id = ?',
                    [requesterId]
                );
                const requesterName = usernameFromRow(meRow[0]?.encrypted_username, requesterId);
                await notify(
                    recipientId,
                    'friend_request',
                    'New friend request',
                    `${requesterName} wants to connect on CipherCampus.`,
                    { requestId: Number(existing.id), fromUserId: requesterId }
                );
                return res.status(201).json({ message: 'Friend request sent.', requestId: Number(existing.id) });
            }
        }

        const [result] = await db.query(
            'INSERT INTO friend_requests (requester_id, recipient_id, status) VALUES (?, ?, ?)',
            [requesterId, recipientId, 'pending']
        );

        const [meRow] = await db.query('SELECT encrypted_username FROM users WHERE id = ?', [
            requesterId,
        ]);
        const requesterName = usernameFromRow(meRow[0]?.encrypted_username, requesterId);
        await notify(
            recipientId,
            'friend_request',
            'New friend request',
            `${requesterName} wants to connect on CipherCampus.`,
            { requestId: Number(result.insertId), fromUserId: requesterId }
        );

        res.status(201).json({
            message: 'Friend request sent.',
            requestId: Number(result.insertId),
        });
    } catch (error) {
        console.error('Send friend request error:', error);
        res.status(500).json({ error: 'Failed to send friend request.' });
    }
};

const acceptRequest = async (req, res) => {
    try {
        const requestId = parseInt(req.params.id, 10);
        const userId = Number(req.user.id);

        const [rows] = await db.query('SELECT * FROM friend_requests WHERE id = ?', [requestId]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Request not found.' });
        }
        const row = rows[0];
        if (Number(row.recipient_id) !== userId) {
            return res.status(403).json({ error: 'Only the recipient can accept this request.' });
        }
        if (row.status !== 'pending') {
            return res.status(400).json({ error: 'This request is no longer pending.' });
        }

        await db.query(
            "UPDATE friend_requests SET status = 'accepted', updated_at = NOW() WHERE id = ?",
            [requestId]
        );

        const [meRow] = await db.query('SELECT encrypted_username FROM users WHERE id = ?', [userId]);
        const accepterName = usernameFromRow(meRow[0]?.encrypted_username, userId);
        await notify(
            Number(row.requester_id),
            'friend_request',
            'Friend request accepted',
            `${accepterName} accepted your friend request.`,
            { requestId, friendUserId: userId }
        );

        res.json({ message: 'Friend request accepted.' });
    } catch (error) {
        console.error('Accept friend request error:', error);
        res.status(500).json({ error: 'Failed to accept request.' });
    }
};

const declineRequest = async (req, res) => {
    try {
        const requestId = parseInt(req.params.id, 10);
        const userId = Number(req.user.id);

        const [rows] = await db.query('SELECT * FROM friend_requests WHERE id = ?', [requestId]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Request not found.' });
        }
        const row = rows[0];
        if (Number(row.recipient_id) !== userId) {
            return res.status(403).json({ error: 'Only the recipient can decline this request.' });
        }
        if (row.status !== 'pending') {
            return res.status(400).json({ error: 'This request is no longer pending.' });
        }

        await db.query(
            "UPDATE friend_requests SET status = 'declined', updated_at = NOW() WHERE id = ?",
            [requestId]
        );

        res.json({ message: 'Friend request declined.' });
    } catch (error) {
        console.error('Decline friend request error:', error);
        res.status(500).json({ error: 'Failed to decline request.' });
    }
};

const removeFriend = async (req, res) => {
    try {
        const friendUserId = parseInt(req.params.userId, 10);
        const userId = Number(req.user.id);

        const [result] = await db.query(
            `DELETE FROM friend_requests
             WHERE status = 'accepted'
               AND ((requester_id = ? AND recipient_id = ?) OR (requester_id = ? AND recipient_id = ?))`,
            [userId, friendUserId, friendUserId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Friendship not found.' });
        }

        res.json({ message: 'Removed from friends.' });
    } catch (error) {
        console.error('Remove friend error:', error);
        res.status(500).json({ error: 'Failed to remove friend.' });
    }
};

const listFriends = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const [rows] = await db.query(
            `SELECT fr.updated_at AS friends_since, u.id, u.encrypted_username
             FROM friend_requests fr
             JOIN users u ON (
                 (fr.requester_id = ? AND u.id = fr.recipient_id)
                 OR (fr.recipient_id = ? AND u.id = fr.requester_id)
             )
             WHERE fr.status = 'accepted' AND (fr.requester_id = ? OR fr.recipient_id = ?)
             ORDER BY fr.updated_at DESC`,
            [userId, userId, userId, userId]
        );

        res.json(
            rows.map((r) => ({
                ...mapUserRow(r),
                friendsSince: r.friends_since,
            }))
        );
    } catch (error) {
        console.error('List friends error:', error);
        res.status(500).json({ error: 'Failed to list friends.' });
    }
};

const listIncoming = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const [rows] = await db.query(
            `SELECT fr.id, fr.created_at, u.id AS user_id, u.encrypted_username
             FROM friend_requests fr
             JOIN users u ON u.id = fr.requester_id
             WHERE fr.recipient_id = ? AND fr.status = 'pending'
             ORDER BY fr.created_at DESC`,
            [userId]
        );

        res.json(
            rows.map((r) => ({
                id: Number(r.id),
                created_at: r.created_at,
                from: mapUserRow({ id: r.user_id, encrypted_username: r.encrypted_username }),
            }))
        );
    } catch (error) {
        console.error('List incoming error:', error);
        res.status(500).json({ error: 'Failed to load requests.' });
    }
};

const listOutgoing = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const [rows] = await db.query(
            `SELECT fr.id, fr.created_at, u.id AS user_id, u.encrypted_username
             FROM friend_requests fr
             JOIN users u ON u.id = fr.recipient_id
             WHERE fr.requester_id = ? AND fr.status = 'pending'
             ORDER BY fr.created_at DESC`,
            [userId]
        );

        res.json(
            rows.map((r) => ({
                id: Number(r.id),
                created_at: r.created_at,
                to: mapUserRow({ id: r.user_id, encrypted_username: r.encrypted_username }),
            }))
        );
    } catch (error) {
        console.error('List outgoing error:', error);
        res.status(500).json({ error: 'Failed to load requests.' });
    }
};

const discoverUsers = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const [users] = await db.query(
            'SELECT id, encrypted_username FROM users WHERE id != ?',
            [userId]
        );

        const friendIds = new Set(await getAcceptedFriendIds(userId));
        const [pending] = await db.query(
            `SELECT requester_id, recipient_id FROM friend_requests
             WHERE status = 'pending' AND (requester_id = ? OR recipient_id = ?)`,
            [userId, userId]
        );

        const pendingWith = new Set();
        for (const p of pending) {
            pendingWith.add(
                Number(p.requester_id) === userId ? Number(p.recipient_id) : Number(p.requester_id)
            );
        }

        const list = users
            .map((u) => mapUserRow(u))
            .filter((u) => !friendIds.has(u.id))
            .map((u) => ({
                ...u,
                requestPending: pendingWith.has(u.id),
            }));

        res.json(list);
    } catch (error) {
        console.error('Discover users error:', error);
        res.status(500).json({ error: 'Failed to discover users.' });
    }
};

module.exports = {
    sendRequest,
    acceptRequest,
    declineRequest,
    removeFriend,
    listFriends,
    listIncoming,
    listOutgoing,
    discoverUsers,
};
