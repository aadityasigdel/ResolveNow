const pool = require("../db.js");

//Get Home feed 
const getPostByFeed = async (userLat, userLng, page = 1) => {
  const limit = 10;
  const offset = (page - 1) * limit;

  const query = `
    WITH complaint_stats AS (
      SELECT
        c.complaint_id,
        c.user_id,

        -- USER DATA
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
        (c.img_proof IS NOT NULL) AS has_image,

        (SELECT COUNT(*)::int FROM vote v WHERE v.complaint_id = c.complaint_id) AS vote_count,
        (SELECT COUNT(*)::int FROM feedback f WHERE f.complaint_id = c.complaint_id) AS feedback_count,

        -- Distance in KM
        6371 * acos(
          LEAST(1, GREATEST(-1,
            cos(radians($1)) * cos(radians(c.latitude)) *
            cos(radians(c.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(c.latitude))
          ))
        ) AS distance_km,

        -- Feedback as JSON
        COALESCE(
          (SELECT jsonb_agg(
            jsonb_build_object(
              'feedback_id', f.feedback_id,
              'user_id', f.user_id,
              'rating', f.rating,
              'comment', f.comment,
              'created_at', f.created_at
            )
          ) FROM feedback f WHERE f.complaint_id = c.complaint_id),
          '[]'::jsonb
        ) AS feedback

      FROM complaint c
      LEFT JOIN users u ON u.user_id = c.user_id 
      WHERE COALESCE(c.moderation_status::text, 'normal') <> 'removed'
    )

    SELECT *,
      (
        (COALESCE(vote_count, 0) * 2) +
        (COALESCE(feedback_count, 0) * 3) -
        (COALESCE(distance_km, 0) * 0.3) -
        (EXTRACT(EPOCH FROM (NOW() - COALESCE(submission_date, NOW()))) / 3600 / 2) +
        CASE
          WHEN COALESCE(priority, 'Medium') = 'High'   THEN 5
          WHEN COALESCE(priority, 'Medium') = 'Medium' THEN 3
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


const getPostImageById = async (id) => {
  const result = await pool.query(
    "SELECT img_proof FROM complaint WHERE complaint_id = $1",
    [id]
  );

  return result.rows[0];
};

module.exports = { getPostByFeed, getPostImageById };
