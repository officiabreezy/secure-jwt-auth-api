import { prisma} from '../prisma';
import { Prisma, User } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/hash';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import crypto from 'crypto';
export async function registerUser(email: string, password: string): Promise<User> {
    const normalizedEmail = email.toLowerCase().trim();
    const passwordHash = await hashPassword(password);

    try {
        const user = await prisma.user.create({
        data: {
            email: normalizedEmail,
            passwordHash,
        }
    });
    return user;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') {
                throw new Error('User with this email already exists');
            }
        }
        throw error;
    }
}

export async function loginUser(email: string, password: string): Promise<{ accessToken: string; refreshToken: string }> {
    const normalizedEmail = email.toLowerCase().trim();

    try {
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user) {
            throw new Error('Invalid email or password');
        }
        const isPasswordValid = await comparePassword(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new Error('Invalid email or password');
        } 
        const accessToken = signAccessToken(user.id);
        // const refreshToken = signRefreshToken(user.id);

        const tokenId = crypto.randomUUID();

        const refreshToken = signRefreshToken({ userId: user.id, tokenId });

        const tokenHash = await hashPassword(tokenId);

        // const refreshHash = await hashPassword(refreshToken);

        await prisma.resetToken.create({
            data: {
                tokenHash,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
            },
        });

        return { accessToken, refreshToken };
    } catch (error) {
        console.error("Error logging in user:", error);
        throw error;
    }
}
