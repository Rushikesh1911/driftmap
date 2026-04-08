import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const ACCESS_TOKEN_TTL_SECONDS = Number(
  process.env.ACCESS_TOKEN_TTL_SECONDS ?? 7 * 24 * 60 * 60,
);
const JWT_SECRET = process.env.JWT_SECRET ?? "dev-only-change-me";

export type AccessTokenPayload = {
  userId: string;
  email: string;
};

type OauthStatePayload = {
  provider: "google" | "github";
};

export const hashPassword = async (password: string) => {
  return bcrypt.hash(password, 12);
};

export const verifyPassword = async (
  password: string,
  passwordHash: string,
) => {
  return bcrypt.compare(password, passwordHash);
};

export const createRawToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashToken = (token: string) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const createAccessToken = (payload: AccessTokenPayload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET) as AccessTokenPayload;
};

export const createOauthStateToken = (payload: OauthStatePayload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: 10 * 60,
  });
};

export const verifyOauthStateToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET) as OauthStatePayload;
};