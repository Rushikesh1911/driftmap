import type { FastifyInstance } from "fastify";
import {
  forgotPasswordController,
  loginController,
  meController,
  oauthCallbackController,
  oauthStartController,
  registerController,
  resetPasswordController,
  verifyEmailController,
} from "../controllers/authController.js";
import { authRateLimitPreHandler } from "../lib/rateLimit.js";

export const registerAuthRoutes = (app: FastifyInstance) => {
  app.get<{
    Params: {
      provider: "google" | "github";
    };
  }>("/auth/oauth/:provider", { preHandler: authRateLimitPreHandler }, oauthStartController);

  app.get<{
    Params: {
      provider: "google" | "github";
    };
    Querystring: {
      code?: string;
      state?: string;
    };
  }>(
    "/auth/oauth/:provider/callback",
    { preHandler: authRateLimitPreHandler },
    oauthCallbackController,
  );

  app.post<{
    Body: {
      fullName?: string;
      email?: string;
      password?: string;
    };
  }>("/auth/register", { preHandler: authRateLimitPreHandler }, registerController);

  app.get<{
    Querystring: {
      token?: string;
    };
  }>("/auth/verify-email", { preHandler: authRateLimitPreHandler }, verifyEmailController);

  app.post<{
    Body: {
      email?: string;
      password?: string;
    };
  }>("/auth/login", { preHandler: authRateLimitPreHandler }, loginController);

  app.get<{ Headers: { authorization?: string } }>(
    "/auth/me",
    { preHandler: authRateLimitPreHandler },
    meController,
  );

  app.post<{
    Body: {
      email?: string;
    };
  }>(
    "/auth/forgot-password",
    { preHandler: authRateLimitPreHandler },
    forgotPasswordController,
  );

  app.post<{
    Body: {
      token?: string;
      password?: string;
    };
  }>(
    "/auth/reset-password",
    { preHandler: authRateLimitPreHandler },
    resetPasswordController,
  );
};
