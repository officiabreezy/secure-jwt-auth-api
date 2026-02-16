import {Request, Response} from 'express';
import {registerUser, loginUser} from '../services/auth.service';
import { loginSchema, registerSchema } from '../validators/auth.schema';
import { ZodError } from 'zod';
import {rotateRefreshToken } from '../services/token.service';
import bcrypt from 'bcrypt';
import { prisma } from '../prisma';
import jwt from 'jsonwebtoken'

export async function registerController(req: Request, res: Response) {
  try {
  const data = registerSchema.parse(req.body);

    const user = await registerUser(data.email, data.password);
    return res.status(201).json({
        message: 'User registered successfully',
        user: { 
            id: user.id,
            email: user.email,
            createdAt: user.createdAt,
        },
     });
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.issues, });
    }

    if (error.message === 'EMAIL_ALREADY_EXISTS') {
      return res.status(409).json({ message: 'Email already in use' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
};

export async function loginController(req: Request, res: Response) {
  try {
    const { email, password } = loginSchema.parse(req.body);
        const tokens = await loginUser(email, password);
        res.status(200).json({ message: 'Login successful', ...tokens });
    } catch (error) {
        if (error instanceof ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: error.issues, });
        }
    return res.status(401).json({ message: 'Invalid email or password' });
    }
};

export async function rotateRefreshTokenController(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
    }
    const tokens = await rotateRefreshToken(refreshToken);
    res.status(200).json({ message: 'Tokens rotated successfully', ...tokens });
  } catch (error) {
    return  res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
};


export async function logoutController(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;

    if(!refreshToken || typeof refreshToken !== 'string') {
      return res.status(400).json({ message: 'Refresh token is required' });
    }

    const payload = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET!
    ) as { sub: string; tokenId: string };
    
    const tokens = await prisma.resetToken.findMany({
      where: {
        userId: payload.sub,
        revoked: false,
        },
      select: {
        id: true,
        tokenHash: true,
      }
    });

    for (const token of tokens) {
      const isMatch = await bcrypt.compare(payload.tokenId, token.tokenHash);

      if (isMatch) {
        await prisma.resetToken.update({
          where: { id: token.id },
          data: { revoked: true },
        });
    return res.status(200).json({ message: 'Logout successful' });
  }
}
    return res.status(401).json({ message: 'Invalid refresh token' });
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'Internal server error' });
  }
}