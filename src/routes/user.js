const express = require("express");
const {
    getUserById,
} = require("../services/userService");
const { authenticate, authorize } = require("../middleware/auth");
const { upload, s3, uploadRevision } = require("../services/s3Service");


const router = express.Router();



router.get("/me", authenticate, async (req, res) => {
    try {
        const { userId, role } = req.user; // ✅ Extract role


        // ✅ Pass `userId`, `requesterId`, and `requesterRole` correctly
        const user = await getUserById(userId, userId, role);

        if (!user) {
            console.error("❌ User not found in database");
            return res.status(404).json({ error: "User not found" });
        }

       return res.json(user);
    } catch (error) {
        console.error("❌ Error fetching user details:", error);
        res.status(500).json({ error: "Failed to fetch user details" });
    }
});







// router.get("/:userId", authenticate, authorize(["admin", "superadmin"]), async (req, res) => {
//
// });





module.exports = router;
