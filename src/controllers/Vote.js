const pool = require('../db.js');
const ToggleVote = async (complaintId, userId) => {
    // Check if user already voted
    const existing = await pool.query(
        "SELECT vote_id FROM vote WHERE user_id=$1 AND complaint_id=$2",
        [userId, complaintId]
    );

    let action;

    if (existing.rows.length > 0) {
        // REMOVE vote
        await pool.query(
            "DELETE FROM vote WHERE user_id=$1 AND complaint_id=$2",
            [userId, complaintId]
        );
        action = "removed";
    } else {
        // ADD vote
        await pool.query(
            "INSERT INTO vote (user_id, complaint_id) VALUES ($1,$2)",
            [userId, complaintId]
        );
        action = "added";
    }

    // Recalculate count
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




module.exports = { ToggleVote };
