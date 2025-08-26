import express from 'express';
const router = express.Router();

import {
  createSubscription,
  checkSuccess,
  checkCancel
} from "../controllers/stripeController.js";




router.get("/subscribe", createSubscription);
router.get("/success", checkSuccess);
router.get("/cancel", checkCancel);

export default router;
