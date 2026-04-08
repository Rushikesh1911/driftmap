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

export const registerAuthRoutes = (app: FastifyInstance) => {
  app.get<{
    Params: {
      provider: "google" | "github";
    };
  }>("/auth/oauth/:provider", oauthStartController);

  app.get<{
    Params: {
      provider: "google" | "github";
    };
    Querystring: {
      code?: string;
      state?: string;
    };
  }>("/auth/oauth/:provider/callback", oauthCallbackController);

  app.post<{
    Body: {
      fullName?: string;
      email?: string;
      password?: string;
    };
  }>("/auth/register", registerController);

  app.get<{
    Querystring: {
      token?: string;
    };
  }>("/auth/verify-email", verifyEmailController);

  app.post<{
    Body: {
      email?: string;
      password?: string;
    };
  }>("/auth/login", loginController);

  app.get<{ Headers: { authorization?: string } }>("/auth/me", meController);

  app.post<{
    Body: {
      email?: string;
    };
  }>("/auth/forgot-password", forgotPasswordController);

  app.post<{
    Body: {
      token?: string;
      password?: string;
    };
  }>("/auth/reset-password", resetPasswordController);
};
