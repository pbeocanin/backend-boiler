const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../prismaClient");
const router = express.Router();



// Load environment variables
const JWT_SECRET = process.env.JWT_SECRET;

const generateTokens = (user) => {
    const accessToken = jwt.sign(
        { userId: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" } // Access token expires in 1 hour
    );

    const refreshToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" } // Refresh token expires in 7 days
    );

    return { accessToken, refreshToken };
};

// Login route
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(401).json({ error: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

        // Generate tokens
        const { accessToken, refreshToken } = generateTokens(user);

        // Store refresh token in DB
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken },
        });

        res.json({ accessToken, refreshToken });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Something went wrong" });
    }
});

router.post("/refresh", async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) return res.status(401).json({ error: "Unauthorized" });

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await prisma.user.findUnique({ where: { id: decoded.userId } });

        if (!user || user.refreshToken !== refreshToken) {
            return res.status(403).json({ error: "Invalid refresh token" });
        }

        // Generate new tokens
        const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

        // Update refresh token in DB
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: newRefreshToken },
        });

        res.json({ accessToken, refreshToken: newRefreshToken });
    } catch (error) {
        return res.status(403).json({ error: "Invalid or expired refresh token" });
    }
});

router.post("/logout", async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) return res.status(401).json({ error: "Unauthorized" });

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        await prisma.user.update({
            where: { id: decoded.userId },
            data: { refreshToken: null },
        });

        res.json({ message: "Logged out successfully" });
    } catch (error) {
        res.status(400).json({ error: "Invalid token" });
    }
});



module.exports = router;
