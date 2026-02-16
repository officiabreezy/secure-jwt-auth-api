import rateLimit from "express-rate-limit";

export const generalRateLimiter = rateLimit({
    windowMs: 2 * 60 * 1000, // 2 minutes
    max: 3, // limit each IP to 3 requests per windowMs
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
});

export const authRateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 4, // limit each IP to 4 requests per windowMs
    message: "Too many requests from this IP, please try again later.",
    skipSuccessfulRequests: true,
});