const db = require('../config/database');

async function getAcceptedFriendIds(userId) {
    const uid = Number(userId);
    const [rows] = await db.query(
        `SELECT requester_id, recipient_id
         FROM friend_requests
         WHERE status = 'accepted' AND (requester_id = ? OR recipient_id = ?)`,
        [uid, uid]
    );
    return rows.map((r) =>
        Number(r.requester_id) === uid ? Number(r.recipient_id) : Number(r.requester_id)
    );
}

async function areFriends(userIdA, userIdB) {
    const a = Number(userIdA);
    const b = Number(userIdB);
    if (a === b) return true;
    const [rows] = await db.query(
        `SELECT id FROM friend_requests
         WHERE status = 'accepted'
           AND ((requester_id = ? AND recipient_id = ?) OR (requester_id = ? AND recipient_id = ?))
         LIMIT 1`,
        [a, b, b, a]
    );
    return rows.length > 0;
}

module.exports = { getAcceptedFriendIds, areFriends };
