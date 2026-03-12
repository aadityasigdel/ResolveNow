const pool = require('../../db.js');

const GetAllComplaints = async () => {
    const { rows } = await pool.query('SELECT * FROM complaint ORDER BY submission_date DESC');
    return rows;
}

const GetComplaintsByUserId = async (userId) => {
    const { rows } = await pool.query(
        'SELECT * FROM complaint WHERE user_id = $1 ORDER BY submission_date DESC',
        [userId]
    );
    return rows;
}

module.exports = { GetAllComplaints, GetComplaintsByUserId };