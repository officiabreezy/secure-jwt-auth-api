import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';
import { signAccessToken, signRefreshToken } from '../utils/jwt';

export async function rotateRefreshToken(oldRefreshToken: string){
    
    const payload = jwt.verify(
    oldRefreshToken,
    process.env.JWT_REFRESH_SECRET!
  ) as { sub: string; tokenId: string };
    
    const tokens = await prisma.resetToken.findMany({
        where: { 
            userId: payload.sub,
            revoked: false
        },
        select:{
            id: true,
            tokenHash: true,
        },
    });
    let matchedTokenId = null;    

    for (const tokenRecord of tokens) {
        const isMatch = await bcrypt.compare(payload.tokenId, tokenRecord.tokenHash);
        if (isMatch) {
            matchedTokenId = tokenRecord.id;
            break;
          }
        }

    if (!matchedTokenId) {
        throw new Error('Invalid or expired reset token');
    }

    await prisma.resetToken.update({ 
        where: { id: matchedTokenId }, 
        data: { revoked: true } 
    });
    

    const accessToken = signAccessToken(payload.sub);

    const newTokenId = crypto.randomUUID();
    // const refreshToken = signRefreshToken(matchedToken.userId);
    
    // const refreshHash = await brcrypt.hash(refreshToken, 10);
    
  const refreshToken = signRefreshToken({
    userId: payload.sub,
    tokenId: newTokenId,
  });

    await prisma.resetToken.create({
    data: {
      userId: payload.sub,
      tokenHash: await bcrypt.hash(newTokenId, 10),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    });
    return { accessToken, refreshToken };
}