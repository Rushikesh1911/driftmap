import { prisma } from "../lib/prisma.js";
import {
  createAccessToken,
  createOauthStateToken,
  createRawToken,
  hashPassword,
  hashToken,
  verifyAccessToken,
  verifyOauthStateToken,
  verifyPassword,
} from "../lib/auth.js";
import { isMailerReady, sendMail } from "../lib/mailer.js";

const EMAIL_VERIFICATION_TTL_HOURS = 24;
const RESET_PASSWORD_TTL_MINUTES = 30;
const APP_BASE_URL = process.env.APP_BASE_URL ?? "http://localhost:3000";
const FRONTEND_OAUTH_CALLBACK_URL =
  process.env.FRONTEND_OAUTH_CALLBACK_URL ??
  `${APP_BASE_URL}/auth/oauth-callback`;

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ?? "";
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI ?? "";

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID ?? "";
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET ?? "";
const GITHUB_REDIRECT_URI = process.env.GITHUB_REDIRECT_URI ?? "";

export class AuthServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export type AuthenticatedUser = {
  id: string;
  fullName: string;
  email: string;
  emailVerifiedAt: Date | null;
};

export type OauthProvider = "google" | "github";

const buildDateLabel = (date: Date) => {
  return `${date.toDateString()} ${date.toTimeString().split(" ")[0]} UTC${date
    .toTimeString()
    .split(" ")
    .slice(1)
    .join(" ")}`;
};

const buildVerificationEmail = (url: string, fullName: string) => {
  return {
    subject: "Verify your DriftMap account",
    text: `Hi ${fullName},\n\nPlease verify your email by opening this link:\n${url}\n\nThis link expires in 24 hours.\n\n- DriftMap`,
    html: `<p>Hi ${fullName},</p><p>Please verify your email by clicking the link below:</p><p><a href="${url}">${url}</a></p><p>This link expires in 24 hours.</p><p>- DriftMap</p>`,
  };
};

const buildPasswordResetEmail = (url: string, fullName: string) => {
  return {
    subject: "Reset your DriftMap password",
    text: `Hi ${fullName},\n\nUse this link to reset your password:\n${url}\n\nThis link expires in 30 minutes. If you did not request this, you can ignore this email.\n\n- DriftMap`,
    html: `<p>Hi ${fullName},</p><p>Use this link to reset your password:</p><p><a href="${url}">${url}</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p><p>- DriftMap</p>`,
  };
};

const buildLoginAlertEmail = (fullName: string, timestamp: Date) => {
  const at = buildDateLabel(timestamp);
  return {
    subject: "New login to your DriftMap account",
    text: `Hi ${fullName},\n\nA new login to your account happened at ${at}.\n\nIf this was not you, reset your password immediately.\n\n- DriftMap`,
    html: `<p>Hi ${fullName},</p><p>A new login to your account happened at <strong>${at}</strong>.</p><p>If this was not you, reset your password immediately.</p><p>- DriftMap</p>`,
  };
};

const buildPasswordChangedEmail = (fullName: string, timestamp: Date) => {
  const at = buildDateLabel(timestamp);
  return {
    subject: "Your DriftMap password was changed",
    text: `Hi ${fullName},\n\nYour password was changed at ${at}.\n\nIf this was not you, contact support immediately.\n\n- DriftMap`,
    html: `<p>Hi ${fullName},</p><p>Your password was changed at <strong>${at}</strong>.</p><p>If this was not you, contact support immediately.</p><p>- DriftMap</p>`,
  };
};

export const registerUser = async (input: {
  fullName?: string;
  email?: string;
  password?: string;
}) => {
  const fullName = input.fullName?.trim();
  const email = input.email?.trim().toLowerCase();
  const password = input.password ?? "";

  if (!fullName || fullName.length < 2) {
    throw new AuthServiceError("Full name is required.", 400);
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthServiceError("A valid email is required.", 400);
  }

  if (password.length < 8) {
    throw new AuthServiceError("Password must be at least 8 characters.", 400);
  }

  const passwordHash = await hashPassword(password);

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser?.emailVerifiedAt) {
    throw new AuthServiceError("Email already registered. Please sign in.", 409);
  }

  const user = existingUser
    ? await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          fullName,
          passwordHash,
        },
      })
    : await prisma.user.create({
        data: {
          fullName,
          email,
          passwordHash,
        },
      });

  const rawToken = createRawToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + EMAIL_VERIFICATION_TTL_HOURS * 60 * 60 * 1000,
  );

  await prisma.$transaction([
    prisma.emailVerificationToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    }),
    prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const verifyUrl = `${APP_BASE_URL}/auth/verify-email?token=${rawToken}`;

  if (isMailerReady()) {
    const emailPayload = buildVerificationEmail(verifyUrl, user.fullName);
    await sendMail({
      to: user.email,
      ...emailPayload,
    });
  }

  return {
    message: "Registration successful. Please verify your email.",
    ...(process.env.NODE_ENV !== "production"
      ? { debugVerificationToken: rawToken }
      : {}),
  };
};

export const verifyEmail = async (token?: string) => {
  if (!token) {
    throw new AuthServiceError("Verification token is required.", 400);
  }

  const tokenHash = hashToken(token);

  const verificationToken = await prisma.emailVerificationToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      user: true,
    },
  });

  if (!verificationToken) {
    throw new AuthServiceError("Verification token is invalid or expired.", 400);
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: verificationToken.userId },
      data: {
        emailVerifiedAt: verificationToken.user.emailVerifiedAt ?? new Date(),
      },
    }),
    prisma.emailVerificationToken.update({
      where: { id: verificationToken.id },
      data: {
        usedAt: new Date(),
      },
    }),
  ]);

  return {
    message: "Email verified successfully.",
  };
};

export const loginUser = async (input: { email?: string; password?: string }) => {
  const email = input.email?.trim().toLowerCase();
  const password = input.password ?? "";

  if (!email || !password) {
    throw new AuthServiceError("Email and password are required.", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AuthServiceError("Invalid email or password.", 401);
  }

  if (!user.passwordHash) {
    throw new AuthServiceError(
      "This account uses social sign-in. Please continue with Google or GitHub.",
      401,
    );
  }

  const isValidPassword = await verifyPassword(password, user.passwordHash);

  if (!isValidPassword) {
    throw new AuthServiceError("Invalid email or password.", 401);
  }

  if (!user.emailVerifiedAt) {
    throw new AuthServiceError("Please verify your email before signing in.", 403);
  }

  const isFirstLogin = !user.lastLoginAt;
  const now = new Date();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      lastLoginAt: now,
    },
  });

  if (isMailerReady()) {
    const emailPayload = buildLoginAlertEmail(user.fullName, now);
    await sendMail({
      to: user.email,
      ...emailPayload,
    });
  }

  const token = createAccessToken({
    userId: user.id,
    email: user.email,
  });

  return {
    token,
    isFirstLogin,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
    },
  };
};

export const getCurrentUser = async (authorizationHeader?: string) => {
  const bearerPrefix = "Bearer ";
  const token =
    authorizationHeader && authorizationHeader.startsWith(bearerPrefix)
      ? authorizationHeader.slice(bearerPrefix.length).trim()
      : "";

  if (!token) {
    throw new AuthServiceError("Authorization token is missing.", 401);
  }

  let payload: { userId: string; email: string };

  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new AuthServiceError("Authorization token is invalid or expired.", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      emailVerifiedAt: true,
    },
  });

  if (!user || user.email !== payload.email) {
    throw new AuthServiceError("User not found for the provided token.", 401);
  }

  return {
    user,
  } as { user: AuthenticatedUser };
};

const getOauthConfig = (provider: OauthProvider) => {
  if (provider === "google") {
    return {
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      redirectUri: GOOGLE_REDIRECT_URI,
    };
  }

  return {
    clientId: GITHUB_CLIENT_ID,
    clientSecret: GITHUB_CLIENT_SECRET,
    redirectUri: GITHUB_REDIRECT_URI,
  };
};

export const getOauthAuthorizationUrl = (provider: OauthProvider) => {
  const config = getOauthConfig(provider);

  if (!config.clientId || !config.clientSecret || !config.redirectUri) {
    throw new AuthServiceError(
      `${provider} OAuth is not configured on the backend.`,
      500,
    );
  }

  const state = createOauthStateToken({ provider });

  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
      state,
    });

    return {
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    };
  }

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: "read:user user:email",
    state,
  });

  return {
    url: `https://github.com/login/oauth/authorize?${params.toString()}`,
  };
};

const fetchGoogleUser = async (code: string) => {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }).toString(),
  });

  if (!tokenRes.ok) {
    throw new AuthServiceError("Google OAuth token exchange failed.", 400);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };

  if (!tokenData.access_token) {
    throw new AuthServiceError("Google OAuth access token missing.", 400);
  }

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
    },
  });

  if (!userRes.ok) {
    throw new AuthServiceError("Google user profile fetch failed.", 400);
  }

  const profile = (await userRes.json()) as {
    sub?: string;
    email?: string;
    name?: string;
  };

  if (!profile.sub || !profile.email) {
    throw new AuthServiceError("Google profile is missing required fields.", 400);
  }

  return {
    providerId: profile.sub,
    email: profile.email.toLowerCase(),
    fullName: profile.name?.trim() || "Google User",
  };
};

const fetchGithubUser = async (code: string) => {
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: GITHUB_CLIENT_ID,
      client_secret: GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: GITHUB_REDIRECT_URI,
    }),
  });

  if (!tokenRes.ok) {
    throw new AuthServiceError("GitHub OAuth token exchange failed.", 400);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };

  if (!tokenData.access_token) {
    throw new AuthServiceError("GitHub OAuth access token missing.", 400);
  }

  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${tokenData.access_token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (!userRes.ok) {
    throw new AuthServiceError("GitHub user profile fetch failed.", 400);
  }

  const profile = (await userRes.json()) as {
    id?: number;
    name?: string;
    login?: string;
    email?: string | null;
  };

  let email = profile.email ?? "";

  if (!email) {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${tokenData.access_token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (emailsRes.ok) {
      const emails = (await emailsRes.json()) as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      const preferred =
        emails.find((item) => item.primary && item.verified) ??
        emails.find((item) => item.verified) ??
        emails[0];
      email = preferred?.email ?? "";
    }
  }

  if (!profile.id || !email) {
    throw new AuthServiceError("GitHub profile is missing required fields.", 400);
  }

  return {
    providerId: String(profile.id),
    email: email.toLowerCase(),
    fullName: profile.name?.trim() || profile.login?.trim() || "GitHub User",
  };
};

export const completeOauthLogin = async (input: {
  provider: OauthProvider;
  code?: string;
  state?: string;
}) => {
  const { provider, code, state } = input;

  if (!code || !state) {
    throw new AuthServiceError("OAuth callback is missing code or state.", 400);
  }

  let parsedState: { provider: OauthProvider };
  try {
    parsedState = verifyOauthStateToken(state) as { provider: OauthProvider };
  } catch {
    throw new AuthServiceError("OAuth state is invalid or expired.", 400);
  }

  if (parsedState.provider !== provider) {
    throw new AuthServiceError("OAuth provider mismatch.", 400);
  }

  const profile =
    provider === "google"
      ? await fetchGoogleUser(code)
      : await fetchGithubUser(code);

  const providerField = provider === "google" ? "googleId" : "githubId";

  let user = await prisma.user.findFirst({
    where:
      provider === "google"
        ? { googleId: profile.providerId }
        : { githubId: profile.providerId },
  });

  if (!user) {
    const existingByEmail = await prisma.user.findUnique({
      where: { email: profile.email },
    });

    if (existingByEmail) {
      user = await prisma.user.update({
        where: { id: existingByEmail.id },
        data:
          providerField === "googleId"
            ? {
                googleId: profile.providerId,
                emailVerifiedAt: existingByEmail.emailVerifiedAt ?? new Date(),
              }
            : {
                githubId: profile.providerId,
                emailVerifiedAt: existingByEmail.emailVerifiedAt ?? new Date(),
              },
      });
    } else {
      user = await prisma.user.create({
        data:
          providerField === "googleId"
            ? {
                fullName: profile.fullName,
                email: profile.email,
                googleId: profile.providerId,
                emailVerifiedAt: new Date(),
              }
            : {
                fullName: profile.fullName,
                email: profile.email,
                githubId: profile.providerId,
                emailVerifiedAt: new Date(),
              },
      });
    }
  }

  const isFirstLogin = !user.lastLoginAt;
  const now = new Date();

  user = await prisma.user.update({
    where: { id: user.id },
    data: {
      lastLoginAt: now,
      emailVerifiedAt: user.emailVerifiedAt ?? now,
    },
  });

  const token = createAccessToken({
    userId: user.id,
    email: user.email,
  });

  const redirectUrl = new URL(FRONTEND_OAUTH_CALLBACK_URL);
  redirectUrl.searchParams.set("token", token);
  redirectUrl.searchParams.set("provider", provider);
  redirectUrl.searchParams.set("isFirstLogin", isFirstLogin ? "1" : "0");

  return {
    redirectUrl: redirectUrl.toString(),
  };
};

export const requestPasswordReset = async (input: { email?: string }) => {
  const email = input.email?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthServiceError("A valid email is required.", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return {
      message: "If an account exists, a reset link has been sent.",
    };
  }

  const rawToken = createRawToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_PASSWORD_TTL_MINUTES * 60 * 1000);

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  if (isMailerReady()) {
    const resetUrl = `${APP_BASE_URL}/auth/reset-password?token=${rawToken}`;
    const emailPayload = buildPasswordResetEmail(resetUrl, user.fullName);
    await sendMail({
      to: user.email,
      ...emailPayload,
    });
  }

  return {
    message: "If an account exists, a reset link has been sent.",
    ...(process.env.NODE_ENV !== "production" ? { debugResetToken: rawToken } : {}),
  };
};

export const resetPassword = async (input: {
  token?: string;
  password?: string;
}) => {
  const rawToken = input.token;
  const nextPassword = input.password ?? "";

  if (!rawToken) {
    throw new AuthServiceError("Reset token is required.", 400);
  }

  if (nextPassword.length < 8) {
    throw new AuthServiceError("Password must be at least 8 characters.", 400);
  }

  const tokenHash = hashToken(rawToken);

  const resetToken = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      user: true,
    },
  });

  if (!resetToken) {
    throw new AuthServiceError("Reset token is invalid or expired.", 400);
  }

  const now = new Date();
  const passwordHash = await hashPassword(nextPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: {
        passwordHash,
        passwordChangedAt: now,
      },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: {
        usedAt: now,
      },
    }),
  ]);

  if (isMailerReady()) {
    const emailPayload = buildPasswordChangedEmail(resetToken.user.fullName, now);
    await sendMail({
      to: resetToken.user.email,
      ...emailPayload,
    });
  }

  return {
    message: "Password reset successful.",
  };
};