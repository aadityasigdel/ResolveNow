const pool = require("../../db");

//Trending logic
const trending = async ({ page = 1, limit = 20, searchQuery = "", searchAll = false } = {}) => {
  const safePage = Number.isFinite(Number(page)) ? Math.max(1, Number(page)) : 1;
  const safeLimit = Number.isFinite(Number(limit))
    ? Math.min(100, Math.max(1, Number(limit)))
    : 20;
  const offset = (safePage - 1) * safeLimit;

  const conditions = [];
  const values = [];

  conditions.push("COALESCE(c.moderation_status::text, 'normal') <> 'removed'");

  if (!searchAll) {
    conditions.push(
      "c.submission_date >= CURRENT_DATE AND c.submission_date < CURRENT_DATE + INTERVAL '1 day'",
    );
  }

  const trimmedQuery = searchQuery?.trim();
  if (trimmedQuery) {
    values.push(`%${trimmedQuery}%`);
    const queryParam = `$${values.length}`;
    conditions.push(`(
      c.title ILIKE ${queryParam}
      OR c.description ILIKE ${queryParam}
      OR c.address ILIKE ${queryParam}
      OR u.name ILIKE ${queryParam}
    )`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  values.push(safeLimit);
  const limitParam = `$${values.length}`;
  values.push(offset);
  const offsetParam = `$${values.length}`;

  const query = `
  SELECT
    c.complaint_id,
    c.user_id,

    u.name   AS name,
    u.name   AS user_name,
      CASE
          WHEN u.avatar IS NOT NULL
          THEN encode(u.avatar, 'base64')
          ELSE NULL
        END AS user_avatar,

    c.title,
    c.description,
    c.category,
    c.priority,
    c.status,
    c.submission_date,
    c.latitude,
    c.longitude,
    c.address,
    (c.img_proof IS NOT NULL) AS has_image,

    v.vote_count

  FROM complaint c
  LEFT JOIN users u ON u.user_id = c.user_id

  LEFT JOIN (
    SELECT complaint_id, COUNT(*)::int AS vote_count
    FROM vote
    GROUP BY complaint_id
  ) v ON v.complaint_id = c.complaint_id

  ${whereClause}

  ORDER BY COALESCE(v.vote_count, 0) DESC, c.submission_date DESC
  LIMIT ${limitParam}
  OFFSET ${offsetParam};
`;

  const { rows } = await pool.query(query, values);
  return rows;
};


module.exports = { trending };