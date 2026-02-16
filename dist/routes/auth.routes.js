"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_controller_2 = require("../controllers/auth.controller");
const router = (0, express_1.Router)();
router.post('/register', auth_controller_1.registerController);
router.post('/login', auth_controller_1.loginController);
router.post('/refresh-token', auth_controller_2.rotateRefreshTokenController);
router.post('/logout', auth_controller_2.logoutController);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map