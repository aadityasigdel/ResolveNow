const express = require("express");
const router = express.Router();

router.use("/user", require("./user.routes"));
router.use("/friend", require("./friend.routes"));
router.use("/complaint", require("./complaint.routes"));
router.use("/post", require("./post.routes"));
router.use("/vote", require("./vote.routes"));
router.use("/notification", require("./notification.routes"));
router.use("/trending", require("./Trending.routes"));
router.use("/review", require("./review.routes"));
router.use("/support", require("./Support.routes"));
router.use("/", require("./Chat.routes"));
router.use("/chat", require("./Chat.routes"));


router.get("/", (req, res) => {
    res.send("API working");
});

module.exports = router;
