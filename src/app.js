import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(cookieParser());

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

import { router as userRouter } from "./routes/user.routes.js";
import { router as historyRouter } from "./routes/history.routes.js";
import { router as storyRouter } from "./routes/story.routes.js";
app.use("/api/v1/users", userRouter);
app.use("/api/v1/history", historyRouter);
app.use("/api/v1/story", storyRouter);
export { app };
