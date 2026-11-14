export type ApiErrorPayload = {
  statusCode: number;
  error: string;
  message: string | string[];
  code?: string;
  timestamp: string;
  path: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshTokenExpiryDate: string; // Date được serialize thành ISO string
};

export type LoginInput = {
  email: string;
  password: string;
};
