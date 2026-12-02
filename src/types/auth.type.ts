export type LoginResponse = {
  accessToken: string;
  refreshTokenExpiryDate: string;
};

export type RegisterResponse = {
  id: string;
  email: string;
  username: string;
  role: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthUser = {
  id: string;
  username: string;
  email: string;
  role: string;
  avatarId?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

/** Body của PATCH /auth/password. */
export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};
