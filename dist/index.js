"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const prisma_1 = require("./prisma");
const ratelimit_1 = require("./middleware/ratelimit");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(ratelimit_1.authRateLimiter);
app.use('/auth', auth_routes_1.default);
async function connectDb() {
    try {
        await prisma_1.prisma.$connect();
        console.log("✅ Database connected successfully");
    }
    catch (err) {
        console.error("❌ Database connection failed:", err);
        process.exit(1); // Stop the server if DB isn't available
    }
}
connectDb();
async function main() {
    try {
        await prisma_1.prisma.$connect();
        if (!prisma_1.prisma.user) {
            throw new Error("User model is not defined in Prisma schema.");
        }
        const users = await prisma_1.prisma.user.findMany();
        console.log("Users found:", users);
    }
    catch (error) {
        console.error("fatal error", error);
    }
}
main();
// main().catch(console.error).finally(() => prisma.$disconnect());
app.get('/', (req, res) => {
    res.send('Hello World!');
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map