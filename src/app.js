import express from "express";
import walletRoutes from "./routes/wallet.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();
app.use(express.json());

app.use("/api/wallets", walletRoutes);
app.use(errorMiddleware);

export default app;