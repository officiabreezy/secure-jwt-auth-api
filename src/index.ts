import dotenv from 'dotenv';
import {app} from './app';
import { prisma } from './prisma';

dotenv.config();

const PORT = process.env.PORT || 3000;

async function connectDb() {
  try {
    await prisma.$connect();
    console.log("✅ Database connected successfully");

      app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
      });
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    process.exit(1); // Stop the server if DB isn't available
  }
}

connectDb();

// async function main() {
//   try {
//     await prisma.$connect();

//     if (!prisma.user) {
//       throw new Error("User model is not defined in Prisma schema.");
//     }

//     const users = await prisma.user.findMany();
//     // console.log("Users found:", users);
//   } catch (error) {
//     console.error("fatal error", error);
//   }
// }

// main();

// // main().catch(console.error).finally(() => prisma.$disconnect());
// app.get('/', (req, res) => {
//   res.send('Hello World!');
// });

// app.listen(PORT, () => {
//   console.log(`Server is running on http://localhost:${PORT}`);
// });
