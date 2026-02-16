"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerController = registerController;
exports.loginController = loginController;
exports.rotateRefreshTokenController = rotateRefreshTokenController;
exports.logoutController = logoutController;
const auth_service_1 = require("../services/auth.service");
const auth_schema_1 = require("../validators/auth.schema");
const zod_1 = require("zod");
const token_service_1 = require("../services/token.service");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = require("../prisma");
async function registerController(req, res) {
    try {
        const data = auth_schema_1.registerSchema.parse(req.body);
        const user = await (0, auth_service_1.registerUser)(data.email, data.password);
        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                email: user.email,
                createdAt: user.createdAt,
            },
        });
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: error.issues, });
        }
        if (error.message === 'EMAIL_ALREADY_EXISTS') {
            return res.status(409).json({ message: 'Email already in use' });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
}
;
async function loginController(req, res) {
    try {
        const { email, password } = auth_schema_1.loginSchema.parse(req.body);
        const tokens = await (0, auth_service_1.loginUser)(email, password);
        res.status(200).json({ message: 'Login successful', ...tokens });
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: error.issues, });
        }
        return res.status(401).json({ message: 'Invalid email or password' });
    }
}
;
async function rotateRefreshTokenController(req, res) {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(400).json({ message: 'Refresh token is required' });
        }
        const tokens = await (0, token_service_1.rotateRefreshToken)(refreshToken);
        res.status(200).json({ message: 'Tokens rotated successfully', ...tokens });
    }
    catch (error) {
        return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
}
;
async function logoutController(req, res) {
    try {
        const { refreshToken } = req.body;
        const tokens = await prisma_1.prisma.resetToken.findMany();
        for (const tokenRecord of tokens) {
            const isMatch = await bcrypt_1.default.compare(refreshToken, tokenRecord.tokenHash);
            if (isMatch) {
                await prisma_1.prisma.resetToken.update({
                    where: { id: tokenRecord.id },
                    data: { revoked: true },
                });
            }
        }
        res.status(200).json({ message: 'Logout successful' });
    }
    catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
}
//# sourceMappingURL=auth.controller.js.map