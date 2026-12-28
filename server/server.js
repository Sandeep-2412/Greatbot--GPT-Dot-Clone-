import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./data/assets.js";
import { connectDB } from "./config/db.js";
import router from "./routes/authRoutes.js";

const app = express();
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
app.use(cookieParser());
app.use(express.json());
app.get("/", (_req, res) => {
  res.send("Server is Live 🚀");
});
app.use("/api/auth", router)
app.use(errorHandler);
connectDB();
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});