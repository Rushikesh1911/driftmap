import type { FastifyReply, FastifyRequest, preHandlerHookHandler } from "fastify";
import { authProtectionConfig } from "./env.js";

type FixedWindowEntry = {
  count: number;
  resetAt: number;
};

type LoginThrottleEntry = {
  attempts: number;
  resetAt: number;
  lockUntil: number | null;
};

const authRateWindowMs = authProtectionConfig.authRateLimitWindowSeconds * 1000;
const loginThrottleWindowMs =
  authProtectionConfig.loginThrottleWindowSeconds * 1000;
const loginThrottleLockMs = authProtectionConfig.loginThrottleLockSeconds * 1000;

const authRateStore = new Map<string, FixedWindowEntry>();
const loginThrottleStore = new Map<string, LoginThrottleEntry>();

const cleanupFixedWindowStore = (now: number) => {
  for (const [key, entry] of authRateStore.entries()) {
    if (entry.resetAt <= now) {
      authRateStore.delete(key);
    }
  }
};

const cleanupLoginThrottleStore = (now: number) => {
  for (const [key, entry] of loginThrottleStore.entries()) {
    if (entry.resetAt <= now && (!entry.lockUntil || entry.lockUntil <= now)) {
      loginThrottleStore.delete(key);
    }
  }
};

export const getClientIpAddress = (request: FastifyRequest) => {
  const forwardedFor = request.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string") {
    const [first] = forwardedFor.split(",");
    if (first?.trim()) {
      return first.trim();
    }
  }

  return request.ip;
};

const getAuthRateKey = (request: FastifyRequest) => {
  const clientIp = getClientIpAddress(request);
  return `auth:${clientIp}`;
};

const getLoginThrottleKey = (ip: string, email?: string) => {
  const normalizedEmail = email?.trim().toLowerCase();
  return normalizedEmail ? `login:${ip}:${normalizedEmail}` : `login:${ip}`;
};

export const authRateLimitPreHandler: preHandlerHookHandler = async (
  request,
  reply,
) => {
  const now = Date.now();
  cleanupFixedWindowStore(now);

  const key = getAuthRateKey(request);
  const current = authRateStore.get(key);

  if (!current || current.resetAt <= now) {
    authRateStore.set(key, {
      count: 1,
      resetAt: now + authRateWindowMs,
    });
    return;
  }

  current.count += 1;
  authRateStore.set(key, current);

  if (current.count > authProtectionConfig.authRateLimitMaxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((current.resetAt - now) / 1000),
    );

    reply.header("Retry-After", String(retryAfterSeconds));
    return reply.status(429).send({
      message: "Too many auth requests. Please try again shortly.",
    });
  }
};

export const isLoginThrottled = (params: { ip: string; email?: string }) => {
  const now = Date.now();
  cleanupLoginThrottleStore(now);

  const key = getLoginThrottleKey(params.ip, params.email);
  const entry = loginThrottleStore.get(key);

  if (!entry || !entry.lockUntil || entry.lockUntil <= now) {
    return {
      blocked: false,
      retryAfterSeconds: 0,
    };
  }

  return {
    blocked: true,
    retryAfterSeconds: Math.max(1, Math.ceil((entry.lockUntil - now) / 1000)),
  };
};

export const registerLoginFailure = (params: { ip: string; email?: string }) => {
  const now = Date.now();
  cleanupLoginThrottleStore(now);

  const key = getLoginThrottleKey(params.ip, params.email);
  const current = loginThrottleStore.get(key);

  const entry: LoginThrottleEntry =
    !current || current.resetAt <= now
      ? {
          attempts: 0,
          resetAt: now + loginThrottleWindowMs,
          lockUntil: null,
        }
      : current;

  entry.attempts += 1;

  if (entry.attempts >= authProtectionConfig.loginThrottleMaxAttempts) {
    entry.lockUntil = now + loginThrottleLockMs;
  }

  loginThrottleStore.set(key, entry);

  return {
    isLocked: Boolean(entry.lockUntil && entry.lockUntil > now),
    retryAfterSeconds: entry.lockUntil
      ? Math.max(1, Math.ceil((entry.lockUntil - now) / 1000))
      : 0,
  };
};

export const clearLoginThrottle = (params: { ip: string; email?: string }) => {
  const key = getLoginThrottleKey(params.ip, params.email);
  loginThrottleStore.delete(key);
};
