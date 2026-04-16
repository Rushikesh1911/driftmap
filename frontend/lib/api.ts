import axios from "axios";
import { getAuthToken } from "@/lib/authToken";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000",
  withCredentials: false,
});

export type MeResponse = {
  user: {
    id: string;
    fullName: string;
    email: string;
    emailVerifiedAt: string | null;
  };
};

export const getMe = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Missing auth token.");
  }

  const response = await api.get<MeResponse>("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export type SubscribeResponse = {
  message: string;
  emailSent: boolean;
  alreadySubscribed: boolean;
};

export const subscribeToUpdates = async (input: {
  email: string;
  source?: string;
}) => {
  const response = await api.post<SubscribeResponse>("/public/subscribe", {
    email: input.email,
    source: input.source ?? "landing-cta",
  });

  return response.data;
};
