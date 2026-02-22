import { Router } from "express";
import { spendController, balanceController } from "../controllers/wallet.controller.js";

const router = Router();

router.post("/spend", spendController);
router.get("/:walletId/balance", balanceController);

export default router;