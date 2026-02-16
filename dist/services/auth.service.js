"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerUser = registerUser;
exports.loginUser = loginUser;
const prisma_1 = require("../prisma");
const client_1 = require("@prisma/client");
const hash_1 = require("../utils/hash");
const jwt_1 = require("../utils/jwt");
async function registerUser(email, password) {
    const normalizedEmail = email.toLowerCase();
    const passwordHash = await (0, hash_1.hashPassword)(password);
    try {
        const user = await prisma_1.prisma.user.create({
            data: {
                email: normalizedEmail,
                passwordHash,
            }
        });
        return user;
    }
    catch (error) {
        if (error instanceof client_1.Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') {
                throw new Error('User with this email already exists');
            }
        }
        throw error;
    }
}
async function loginUser(email, password) {
    try {
        const user = await prisma_1.prisma.user.findUnique({ where: { email: email.toLocaleLowerCase().trim() } });
        if (!user) {
            throw new Error('Invalid email or password');
        }
        const isPasswordValid = await (0, hash_1.comparePassword)(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new Error('Invalid email or password');
        }
        const accessToken = (0, jwt_1.signAccessToken)(user.id);
        const refreshToken = (0, jwt_1.signRefreshToken)(user.id);
        const refreshHash = await (0, hash_1.hashPassword)(refreshToken);
        await prisma_1.prisma.resetToken.create({
            data: {
                tokenHash: refreshHash,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
            },
        });
        return { accessToken, refreshToken };
    }
    catch (error) {
        console.error("Error logging in user:", error);
        throw error;
    }
}
//# sourceMappingURL=auth.service.js.map