"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signRefreshToken = exports.signAccessToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const signAccessToken = (userId) => {
    return jsonwebtoken_1.default.sign({ sub: userId }, process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: '15m',
    });
};
exports.signAccessToken = signAccessToken;
const signRefreshToken = (userId) => {
    return jsonwebtoken_1.default.sign({ sub: userId }, process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: '7d',
    });
};
exports.signRefreshToken = signRefreshToken;
//# sourceMappingURL=jwt.js.map