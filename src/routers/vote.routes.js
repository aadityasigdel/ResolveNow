const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const { toggleVote } = require("../controllers/Vote");


//Vote or unvote
router.post("/", authenticateToken, async (req, res) => {
  const data = await toggleVote(
    req.body.complaintId,
    req.user.user_id
  );
  res.json(data);
});

module.exports = router;
