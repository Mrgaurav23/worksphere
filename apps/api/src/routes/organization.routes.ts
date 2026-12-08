import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { 
    createOrganizationController,
    getOrganizationsController,
    getOrganizationMembersController,
} from "../controllers/organization.controller.js";

const router = Router();

// Create organization
router.post(
    "/create-org", 
    authenticate, 
    createOrganizationController
);

// Get logged-in user's organizations
router.get(
    "/get-user-org", 
    authenticate, 
    getOrganizationsController
);

// Get active members of an organization
router.get(
  "/:organizationId/members",
  authenticate,
  getOrganizationMembersController
);

export default router;