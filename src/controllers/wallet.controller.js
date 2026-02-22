import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { spend, getBalance } from "../services/wallet.service.js";

export const spendController = asyncHandler(async (req, res) => {
  const { walletId, amount } = req.body;
  const idempotencyKey = req.headers["idempotency-key"];

  const result = await spend(walletId, amount, idempotencyKey);

  const message =
    result.status === "DUPLICATE"
      ? "Duplicate request ignored"
      : "Spend successful";

  res.status(200).json(new ApiResponse(200, result, message));
});

export const balanceController = asyncHandler(async (req, res) => {
  const { walletId } = req.params;
  const result = await getBalance(walletId);
  res.status(200).json(new ApiResponse(200, result));
});