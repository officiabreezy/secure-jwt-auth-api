import { Router } from "express";
import { registerController, loginController } from "../controllers/auth.controller";
import {rotateRefreshTokenController, logoutController} from '../controllers/auth.controller';
const router = Router();

router.post('/register', registerController);
router.post('/login', loginController);
router.post('/refresh-token', rotateRefreshTokenController);
router.post('/logout', logoutController);

export default router;