const pool = require("../../db");

const ALLOWED_REASONS = new Set([
  "spam",
  "false_information",
  "abusive_language",
  "hate_or_harassment",
  "sexual_content",
  "violence",
  "other",
]);

const HIGH_SEVERITY_REASONS = new Set([
  "hate_or_harassment",
  "sexual_content",
  "violence",
]);

const submitComplaintFlag = async (complaintId, flaggerUserId, reasonCode, reasonText = "") => {
  if (!Number.isInteger(complaintId) || complaintId <= 0) {
    throw new Error("Invalid complaint ID");
  }

  if (!ALLOWED_REASONS.has(reasonCode)) {
    throw new Error("Invalid flag reason");
  }

  const complaintRes = await pool.query(
    "SELECT complaint_id, status, moderation_status FROM complaint WHERE complaint_id = $1",
    [complaintId]
  );

  if (complaintRes.rows.length === 0) {
    throw new Error("Complaint not found");
  }

  const complaint = complaintRes.rows[0];
  if (complaint.status === "Removed" || complaint.moderation_status === "removed") {
    throw new Error("Removed complaints cannot be flagged");
  }

  const userRes = await pool.query(
    "SELECT is_blocked FROM users WHERE user_id = $1",
    [flaggerUserId]
  );

  if (userRes.rows.length === 0) {
    throw new Error("User not found");
  }

  if (userRes.rows[0].is_blocked === true) {
    throw new Error("Blocked users cannot flag complaints");
  }

  const existingFlag = await pool.query(
    `SELECT flag_id
     FROM complaint_flag
     WHERE complaint_id = $1
       AND flagger_user_id = $2
       AND status IN ('open', 'reviewing')
     LIMIT 1`,
    [complaintId, flaggerUserId]
  );

  if (existingFlag.rows.length > 0) {
    throw new Error("You have already flagged this complaint");
  }

  const severityScore = HIGH_SEVERITY_REASONS.has(reasonCode) ? 2 : 1;

  const insertRes = await pool.query(
    `INSERT INTO complaint_flag
      (complaint_id, flagger_user_id, reason_code, reason_text, severity_score, status)
     VALUES ($1, $2, $3, $4, $5, 'open')
     RETURNING flag_id, complaint_id, flagger_user_id, reason_code, reason_text, severity_score, status, created_at`,
    [complaintId, flaggerUserId, reasonCode, reasonText || null, severityScore]
  );

  const triageRes = await pool.query(
    `SELECT
       COUNT(DISTINCT flagger_user_id)::int AS unique_flags_24h,
       COUNT(DISTINCT CASE
         WHEN reason_code IN ('hate_or_harassment', 'sexual_content', 'violence')
         THEN flagger_user_id
       END)::int AS high_severity_unique_24h,
       COUNT(*)::int AS total_flags
     FROM complaint_flag
     WHERE complaint_id = $1
       AND status IN ('open', 'reviewing')
       AND created_at >= NOW() - INTERVAL '24 hours'`,
    [complaintId]
  );

  const triage = triageRes.rows[0] || {
    unique_flags_24h: 0,
    high_severity_unique_24h: 0,
    total_flags: 0,
  };

  let moderationStatus = "normal";
  if (triage.high_severity_unique_24h >= 2) {
    moderationStatus = "hidden";
  } else if (triage.unique_flags_24h >= 3) {
    moderationStatus = "under_review";
  }

  await pool.query(
    `UPDATE complaint
     SET moderation_status = $1,
         flag_count = COALESCE(flag_count, 0) + 1,
         last_flagged_at = NOW()
     WHERE complaint_id = $2`,
    [moderationStatus, complaintId]
  );

  return {
    flag: insertRes.rows[0],
    triage: {
      uniqueFlags24h: triage.unique_flags_24h,
      highSeverityUnique24h: triage.high_severity_unique_24h,
      totalFlags: triage.total_flags,
      moderationStatus,
    },
  };
};

module.exports = {
  submitComplaintFlag,
};
