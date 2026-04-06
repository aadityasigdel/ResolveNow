const pool = require('../db.js');

//vote or unvote complaints
const toggleVote = async (complaintId, userId) => {

    const existing = await pool.query(
        "SELECT vote_id FROM vote WHERE user_id=$1 AND complaint_id=$2",
        [userId, complaintId]
    );

    let action;

    if (existing.rows.length > 0) {
        await pool.query(
            "DELETE FROM vote WHERE user_id=$1 AND complaint_id=$2",
            [userId, complaintId]
        );
        action = "removed";
    } else {
        await pool.query(
            "INSERT INTO vote (user_id, complaint_id) VALUES ($1,$2)",
            [userId, complaintId]
        );
        action = "added";
    }

    const count = await pool.query(
        "SELECT COUNT(*) FROM vote WHERE complaint_id=$1",
        [complaintId]
    );

    return {
        success: true,
        action,
        complaint_id: complaintId,
        vote_count: Number(count.rows[0].count)
    };
};




module.exports = { toggleVote };
