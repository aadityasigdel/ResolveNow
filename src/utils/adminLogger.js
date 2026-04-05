const pool = require("../db");

/**
 * Logs an administrative action to the admin_log table.
 * @param {number} adminId - The ID of the admin performing the action.
 * @param {string} action - The type of action (e.g., 'UPDATE_COMPLAINT', 'DELETE_USER').
 * @param {string} details - Detailed description of the action.
 */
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
    console.error("CRITICAL ERROR: Failed to log admin action:", err);
    // In production, you might want to log this to an external service or a flat file.
  }
};

module.exports = logAdminAction;
