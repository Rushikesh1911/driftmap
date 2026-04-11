import type { FastifyReply, FastifyRequest } from "fastify";
import {
  clearLoginThrottle,
  getClientIpAddress,
  isLoginThrottled,
  registerLoginFailure,
} from "../lib/rateLimit.js";
import {
  AuthServiceError,
  completeOauthLogin,
  getCurrentUser,
  getOauthAuthorizationUrl,
  loginUser,
  OauthProvider,
  registerUser,
  requestPasswordReset,
  resetPassword,
  verifyEmail,
} from "../services/authService.js";

type RegisterRequest = FastifyRequest<{
  Body: {
    fullName?: string;
    email?: string;
    password?: string;
  };
}>;

type VerifyEmailRequest = FastifyRequest<{
  Querystring: {
    token?: string;
  };
}>;

type LoginRequest = FastifyRequest<{
  Body: {
    email?: string;
    password?: string;
  };
}>;

type MeRequest = FastifyRequest<{
  Headers: {
    authorization?: string;
  };
}>;

type ForgotPasswordRequest = FastifyRequest<{
  Body: {
    email?: string;
  };
}>;

type ResetPasswordRequest = FastifyRequest<{
  Body: {
    token?: string;
    password?: string;
  };
}>;

type OauthStartRequest = FastifyRequest<{
  Params: {
    provider: OauthProvider;
  };
}>;

type OauthCallbackRequest = FastifyRequest<{
  Params: {
    provider: OauthProvider;
  };
  Querystring: {
    code?: string;
    state?: string;
  };
}>;

const handleControllerError = (error: unknown, reply: FastifyReply) => {
  if (error instanceof AuthServiceError) {
    return reply.status(error.statusCode).send({ message: error.message });
  }

  return reply.status(500).send({ message: "Internal server error." });
};

export const registerController = async (
  request: RegisterRequest,
  reply: FastifyReply,
) => {
  try {
    const payload = await registerUser(request.body);
    return reply.status(201).send(payload);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const verifyEmailController = async (
  request: VerifyEmailRequest,
  reply: FastifyReply,
) => {
  try {
    const payload = await verifyEmail(request.query.token);
    return reply.send(payload);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const loginController = async (
  request: LoginRequest,
  reply: FastifyReply,
) => {
  const normalizedEmail = request.body.email?.trim().toLowerCase();
  const clientIp = getClientIpAddress(request);
  const throttleState = isLoginThrottled({
    ip: clientIp,
    email: normalizedEmail,
  });

  if (throttleState.blocked) {
    reply.header("Retry-After", String(throttleState.retryAfterSeconds));
    return reply.status(429).send({
      message: "Too many failed login attempts. Please try again later.",
    });
  }

  try {
    const payload = await loginUser(request.body);
    clearLoginThrottle({
      ip: clientIp,
      email: normalizedEmail,
    });
    return reply.send(payload);
  } catch (error) {
    if (error instanceof AuthServiceError && error.statusCode === 401) {
      const failureResult = registerLoginFailure({
        ip: clientIp,
        email: normalizedEmail,
      });

      if (failureResult.isLocked) {
        reply.header("Retry-After", String(failureResult.retryAfterSeconds));
        return reply.status(429).send({
          message: "Too many failed login attempts. Please try again later.",
        });
      }
    }

    return handleControllerError(error, reply);
  }
};

export const meController = async (request: MeRequest, reply: FastifyReply) => {
  try {
    const payload = await getCurrentUser(request.headers.authorization);
    return reply.send(payload);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const forgotPasswordController = async (
  request: ForgotPasswordRequest,
  reply: FastifyReply,
) => {
  try {
    const payload = await requestPasswordReset(request.body);
    return reply.send(payload);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const resetPasswordController = async (
  request: ResetPasswordRequest,
  reply: FastifyReply,
) => {
  try {
    const payload = await resetPassword(request.body);
    return reply.send(payload);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const oauthStartController = async (
  request: OauthStartRequest,
  reply: FastifyReply,
) => {
  try {
    const payload = await getOauthAuthorizationUrl(request.params.provider);
    return reply.redirect(payload.url);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const oauthCallbackController = async (
  request: OauthCallbackRequest,
  reply: FastifyReply,
) => {
  try {
    const payload = await completeOauthLogin({
      provider: request.params.provider,
      code: request.query.code,
      state: request.query.state,
    });
    return reply.redirect(payload.redirectUrl);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};