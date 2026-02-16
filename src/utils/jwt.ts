import jwt from 'jsonwebtoken';

const accessSecret = process.env.JWT_ACCESS_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;

if (!accessSecret || !refreshSecret) {
  throw new Error('JWT secrets are not defined in environment variables');
}

export const signAccessToken = (userId: string) => {
    return jwt.sign({ sub: userId }, accessSecret, {
        expiresIn: '15m',
    });
}

export const signRefreshToken = (payload: { userId: string; tokenId: string }) => {
    return jwt.sign({ sub: payload.userId, tokenId: payload.tokenId }, refreshSecret, {
        expiresIn: '7d',
    });
}