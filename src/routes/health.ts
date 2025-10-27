import { Router } from "express";
import { basicHealth } from "../controllers/HealthController";

const router = Router();

// Health Check Endpoint
router.get("/", basicHealth);

export default router;
