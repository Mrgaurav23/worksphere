import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { createOrganizationController,getOrganizationsController } from "../controllers/organization.controller.js";

const router = Router();

// Create organization
router.post("/create-org", authenticate, createOrganizationController);

// Get logged-in user's organizations
router.get("/get-user-org", authenticate, getOrganizationsController);

export default router;