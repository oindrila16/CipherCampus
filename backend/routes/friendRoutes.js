const express = require('express');
const {
    sendRequest,
    acceptRequest,
    declineRequest,
    removeFriend,
    listFriends,
    listIncoming,
    listOutgoing,
    discoverUsers,
} = require('../controllers/friendController');

const router = express.Router();

router.get('/', listFriends);
router.get('/discover', discoverUsers);
router.get('/requests/incoming', listIncoming);
router.get('/requests/outgoing', listOutgoing);
router.post('/request', sendRequest);
router.post('/requests/:id/accept', acceptRequest);
router.post('/requests/:id/decline', declineRequest);
router.delete('/:userId', removeFriend);

module.exports = router;
