const parsePositiveInteger = (name: string, fallback: number) => {
  const rawValue = process.env[name];

  if (!rawValue) {
    return fallback;
  }

  const parsed = Number(rawValue);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }

  return parsed;
};

const isLocalhostOrigin = (value: string) => {
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(value);
};

const isValidAbsoluteUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const authProtectionConfig = {
  authRateLimitWindowSeconds: parsePositiveInteger(
    "AUTH_RATE_LIMIT_WINDOW_SECONDS",
    60,
  ),
  authRateLimitMaxRequests: parsePositiveInteger("AUTH_RATE_LIMIT_MAX", 30),
  loginThrottleWindowSeconds: parsePositiveInteger(
    "LOGIN_THROTTLE_WINDOW_SECONDS",
    15 * 60,
  ),
  loginThrottleMaxAttempts: parsePositiveInteger(
    "LOGIN_THROTTLE_MAX_ATTEMPTS",
    5,
  ),
  loginThrottleLockSeconds: parsePositiveInteger(
    "LOGIN_THROTTLE_LOCK_SECONDS",
    15 * 60,
  ),
};

export const validateEnvironment = () => {
  const errors: string[] = [];
  const nodeEnv = process.env.NODE_ENV ?? "development";

  const requiredVariables = ["DATABASE_URL", "APP_BASE_URL", "JWT_SECRET"];

  requiredVariables.forEach((name) => {
    if (!process.env[name]?.trim()) {
      errors.push(`${name} is required.`);
    }
  });

  const appBaseUrl = process.env.APP_BASE_URL;
  if (appBaseUrl && !isValidAbsoluteUrl(appBaseUrl)) {
    errors.push("APP_BASE_URL must be a valid absolute http/https URL.");
  }

  const frontendOauthCallbackUrl = process.env.FRONTEND_OAUTH_CALLBACK_URL;
  if (
    frontendOauthCallbackUrl &&
    !isValidAbsoluteUrl(frontendOauthCallbackUrl)
  ) {
    errors.push(
      "FRONTEND_OAUTH_CALLBACK_URL must be a valid absolute http/https URL.",
    );
  }

  const corsOrigins = process.env.CORS_ORIGIN;
  if (corsOrigins) {
    corsOrigins
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
      .forEach((origin) => {
        if (!isValidAbsoluteUrl(origin) && !isLocalhostOrigin(origin)) {
          errors.push(
            `CORS_ORIGIN contains an invalid origin: ${origin}. Use absolute http/https origins separated by commas.`,
          );
        }
      });
  }

  const jwtSecret = process.env.JWT_SECRET ?? "";
  if (jwtSecret && jwtSecret.length < 32) {
    errors.push("JWT_SECRET must be at least 32 characters long.");
  }

  if (nodeEnv === "production" && jwtSecret === "dev-only-change-me") {
    errors.push("JWT_SECRET must not use a default development value in production.");
  }

  if (nodeEnv === "production" && !process.env.DRIFTMAP_CLI_API_KEY?.trim()) {
    errors.push("DRIFTMAP_CLI_API_KEY is required in production for /cli routes.");
  }

  const googleConfig = [
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  ];

  if (googleConfig.some(Boolean) && !googleConfig.every(Boolean)) {
    errors.push(
      "Google OAuth configuration is partial. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI together.",
    );
  }

  const githubConfig = [
    process.env.GITHUB_CLIENT_ID,
    process.env.GITHUB_CLIENT_SECRET,
    process.env.GITHUB_REDIRECT_URI,
  ];

  if (githubConfig.some(Boolean) && !githubConfig.every(Boolean)) {
    errors.push(
      "GitHub OAuth configuration is partial. Set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, and GITHUB_REDIRECT_URI together.",
    );
  }

  const integerVariables = [
    "PORT",
    "ACCESS_TOKEN_TTL_SECONDS",
    "AUTH_RATE_LIMIT_WINDOW_SECONDS",
    "AUTH_RATE_LIMIT_MAX",
    "LOGIN_THROTTLE_WINDOW_SECONDS",
    "LOGIN_THROTTLE_MAX_ATTEMPTS",
    "LOGIN_THROTTLE_LOCK_SECONDS",
  ];

  integerVariables.forEach((name) => {
    const rawValue = process.env[name];
    if (!rawValue) {
      return;
    }

    const parsed = Number(rawValue);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      errors.push(`${name} must be a positive integer.`);
    }
  });

  if (errors.length > 0) {
    throw new Error(`Environment validation failed:\n- ${errors.join("\n- ")}`);
  }
};
