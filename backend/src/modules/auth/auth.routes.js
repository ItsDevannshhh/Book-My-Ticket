import { Router } from "express";
import { LoginDto, RegisterDto } from "./dto/auth.dto.js";
import validate from "../../common/middleware/validate.middleware.js";
import * as authController from "./auth.controllers.js";
import authenticate from "./auth.middleware.js";

const router = Router();

router.post("/register", validate(RegisterDto), authController.register);
router.post("/login", validate(LoginDto), authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authenticate, authController.logout);

export default router;