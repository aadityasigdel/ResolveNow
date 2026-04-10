const pool = require("../db");


const logAdminAction = async (adminId, action, details) => {
  try {
    if (!adminId) {
      console.warn(`Admin action logged without adminId: ${action}`);
      return;
    }

    await pool.query(
      `INSERT INTO admin_log (admin_id, action, details) VALUES ($1, $2, $3)`,
      [adminId, action, details]
    );
  } catch (err) {
    console.error(" Failed to log admin action:", err);
  }
};

module.exports = logAdminAction;
