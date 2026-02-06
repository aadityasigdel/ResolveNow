const pool = require('../../db.js');

const GetAllComplaints = async () => {

    const rows = pool.query('select * from complaint')
    return rows;
}

module.exports = { GetAllComplaints };