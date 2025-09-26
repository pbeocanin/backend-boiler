require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");


const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
    res.send("");
});
app.use("/auth", authRoutes);

app.use("/users", userRoutes);





const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
