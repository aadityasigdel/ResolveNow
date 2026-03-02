const pool = require("../db.js");

const GetPostByFeed = async (userLat, userLng, page = 1) => {
  const limit = 10;
  const offset = (page - 1) * limit;

  const query = `
    WITH complaint_stats AS (
      SELECT
        c.complaint_id,
        c.user_id,

        -- USER DATA
        u.name   AS user_name,
        u.name AS user_name,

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
        c.resolution_date,
        c.latitude,
        c.longitude,
        c.address,
        c.img_proof,

        COUNT(DISTINCT v.vote_id)::int     AS vote_count,
        COUNT(DISTINCT f.feedback_id)::int AS feedback_count,

        -- Distance in KM
        6371 * acos(
          cos(radians($1)) * cos(radians(c.latitude)) *
          cos(radians(c.longitude) - radians($2)) +
          sin(radians($1)) * sin(radians(c.latitude))
        ) AS distance_km,

        -- Feedback as JSON
        COALESCE(
          jsonb_agg(
            DISTINCT jsonb_build_object(
              'feedback_id', f.feedback_id,
              'user_id', f.user_id,
              'rating', f.rating,
              'comment', f.comment,
              'created_at', f.created_at
            )
          ) FILTER (WHERE f.feedback_id IS NOT NULL),
          '[]'::jsonb
        ) AS feedback

      FROM complaint c
      LEFT JOIN users u    ON u.user_id = c.user_id 
      LEFT JOIN vote v     ON v.complaint_id = c.complaint_id
      LEFT JOIN feedback f ON f.complaint_id = c.complaint_id

      WHERE c.status = 'Posted'
      GROUP BY c.complaint_id, u.name, u.avatar
    )

    SELECT *,
      (
        (vote_count * 2) +
        (feedback_count * 3) -
        (COALESCE(distance_km, 0) * 0.3) -
        (EXTRACT(EPOCH FROM (NOW() - submission_date)) / 3600 / 2) +
        CASE
          WHEN priority = 'High'   THEN 5
          WHEN priority = 'Medium' THEN 3
          ELSE 1
        END
      ) AS score

    FROM complaint_stats
    ORDER BY score DESC
    LIMIT $3 OFFSET $4;
  `;

  const { rows } = await pool.query(query, [
    userLat,
    userLng,
    limit,
    offset,
  ]);

  return rows;
};


const GetPostImageById = async (id) => {
  const result = await pool.query(
    "SELECT img_proof FROM complaint WHERE complaint_id = $1",
    [id]
  );

  return result.rows[0];
};

module.exports = { GetPostByFeed, GetPostImageById };
