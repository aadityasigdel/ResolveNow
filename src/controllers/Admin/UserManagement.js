const pool = require("../../db");
const bcrypt = require("bcrypt");

// GET ALL USERS with pagination
const getAllUsers = async (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;

  // Get paginated users
  const usersRes = await pool.query(
    `SELECT 
      user_id, name, email, role, contact_number, address, org_type, org_description, bio, created_at 
      FROM users
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  // Get total count for pagination metadata
  const countRes = await pool.query('SELECT COUNT(*) FROM users');
  const total = parseInt(countRes.rows[0].count);

  return {
    users: usersRes.rows,
    total
  };
};

// GET SINGLE USER
const getUserById = async (user_id) => {
  const res = await pool.query(
    `SELECT 
      user_id, name, email, role, contact_number, address, org_type, org_description, bio, 
      CASE WHEN avatar IS NOT NULL THEN encode(avatar, 'base64') ELSE NULL END AS avatar, created_at
      FROM users
      WHERE user_id = $1`,
    [user_id]
  );
  return res.rows[0];
};

// CREATE USER
const createUser = async (name, email, password, role = "user") => {
  const hash = await bcrypt.hash(password, 10);
  const res = await pool.query(
    `INSERT INTO users (name,email,password,role)
     VALUES ($1,$2,$3,$4)
     RETURNING user_id, name, email, role, created_at`,
    [name, email, hash, role]
  );
  return res.rows[0];
};

// UPDATE USER PROFILE
const updateUser = async (user_id, data) => {
  const { name, contact_number, address, bio, avatar, org_type, org_description } = data;

  const res = await pool.query(
    `UPDATE users
     SET name=$1,
         contact_number=$2,
         address=$3,
         bio=$4,
         avatar=$5,
         org_type=$6,
         org_description=$7
     WHERE user_id=$8
     RETURNING user_id, name, email, role, contact_number, address, bio, 
               CASE WHEN avatar IS NOT NULL THEN encode(avatar, 'base64') ELSE NULL END AS avatar, 
               org_type, org_description`,
    [name, contact_number, address, bio, avatar, org_type, org_description, user_id]
  );

  return res.rows[0];
};

// SWITCH ROLE
const switchRole = async (user_id, role) => {
  const res = await pool.query(
    `UPDATE users SET role=$1 WHERE user_id=$2 RETURNING user_id, name, email, role`,
    [role, user_id]
  );
  return res.rows[0];
};

// CHANGE PASSWORD
const changePassword = async (user_id, newPassword) => {
  const hash = await bcrypt.hash(newPassword, 10);
  await pool.query(`UPDATE users SET password=$1 WHERE user_id=$2`, [hash, user_id]);
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  switchRole,
  changePassword,
};