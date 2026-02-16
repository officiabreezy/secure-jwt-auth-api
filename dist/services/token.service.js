"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rotateRefreshToken = rotateRefreshToken;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = require("../prisma");
const jwt_1 = require("../utils/jwt");
async function rotateRefreshToken(oldToken) {
    const tokens = await prisma_1.prisma.resetToken.findMany({
        where: { revoked: false },
    });
    let matchedToken = null;
    for (const tokenRecord of tokens) {
        const isMatch = await bcrypt_1.default.compare(oldToken, tokenRecord.tokenHash);
        if (isMatch) {
            matchedToken = tokenRecord;
            break;
        }
    }
    if (!matchedToken || matchedToken.expiresAt < new Date()) {
        throw new Error('Invalid or expired reset token');
    }
    await prisma_1.prisma.resetToken.update({
        where: { id: matchedToken.id },
        data: { revoked: true }
    });
    const accessToken = (0, jwt_1.signAccessToken)(matchedToken.userId);
    const refreshToken = (0, jwt_1.signRefreshToken)(matchedToken.userId);
    const refreshHash = await bcrypt_1.default.hash(refreshToken, 10);
    await prisma_1.prisma.resetToken.create({
        data: {
            tokenHash: refreshHash,
            userId: matchedToken.userId,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        },
    });
    return { accessToken, refreshToken };
}
//# sourceMappingURL=token.service.js.map