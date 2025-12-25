const pool = require('../db.js');

const GetPostByFeed = async (userLat, userLng) => {
    const query = `
        WITH complaint_stats AS (
            SELECT
                c.*,
                COUNT(DISTINCT v.vote_id)::int AS vote_count,
                COUNT(DISTINCT f.feedback_id)::int AS feedback_count,
                6371 * acos(
                    cos(radians($1)) * cos(radians(c.latitude)) *
                    cos(radians(c.longitude) - radians($2)) +
                    sin(radians($1)) * sin(radians(c.latitude))
                ) AS distance_km,
                COALESCE(
                    jsonb_agg(DISTINCT jsonb_build_object(
                        'feedback_id', f.feedback_id,
                        'user_id', f.user_id,
                        'rating', f.rating,
                        'comment', f.comment,
                        'created_at', f.created_at
                    )) FILTER (WHERE f.feedback_id IS NOT NULL),
                    '[]'::jsonb
                ) AS feedback
            FROM complaint c
            LEFT JOIN vote v ON v.complaint_id = c.complaint_id
            LEFT JOIN feedback f ON f.complaint_id = c.complaint_id
            WHERE c.status = 'Posted'
            GROUP BY c.complaint_id
        )
        SELECT *,
            (
                (vote_count * 2) +
                (feedback_count * 3) -
                (distance_km * 0.3) -
                (EXTRACT(EPOCH FROM (NOW() - submission_date)) / 3600 / 2) +
                CASE
                    WHEN priority = 'High' THEN 5
                    WHEN priority = 'Medium' THEN 3
                    ELSE 1
                END
            ) AS score
        FROM complaint_stats
        ORDER BY score DESC
        LIMIT 20;
    `;
    const { rows } = await pool.query(query, [userLat, userLng]);
    return rows;
};

module.exports = { GetPostByFeed };
