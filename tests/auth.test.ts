import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';

describe('Auth Routes', () => {
   let refreshToken: string;

   beforeAll(async () => {
     await prisma.resetToken.deleteMany();
     await prisma.user.deleteMany();
   });

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password',
      });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'User registered successfully');
    expect(res.body.user).toHaveProperty('email', 'test@example.com');

  });

  it('should login an existing user', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password',
      });

    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();

    refreshToken = res.body.refreshToken;
  });

  it('should refresh token', async () => {
    const res = await request(app)
      .post('/auth/refresh-token')
      .send({ refreshToken });

    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();

    refreshToken = res.body.refreshToken;
  });

  it('should logout user successfully', async () => {
    const res = await request(app)
      .post('/auth/logout')
      .send({ refreshToken });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'Logout successful');
   
  });

  it('should not refresh token after logout', async () => {

    const res = await request(app)
      .post('/auth/refresh-token')
      .send({ refreshToken });

    expect(res.status).toBe(401); // or 401 if you handle it
  });

  afterAll(async () => {
  await prisma.$disconnect();
 });
});
