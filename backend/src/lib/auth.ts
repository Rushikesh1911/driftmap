import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const parseAccessTokenTtlSeconds = () => {
  const rawValue = process.env.ACCESS_TOKEN_TTL_SECONDS;

  if (!rawValue) {
    return 7 * 24 * 60 * 60;
  }

  const parsed = Number(rawValue);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("ACCESS_TOKEN_TTL_SECONDS must be a positive integer.");
  }

  return parsed;
};

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is required.");
  }

  return secret;
};

const ACCESS_TOKEN_TTL_SECONDS = parseAccessTokenTtlSeconds();
const JWT_SECRET = getJwtSecret();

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