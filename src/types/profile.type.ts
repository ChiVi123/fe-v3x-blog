/** Body của PATCH /users/me. Gửi trường nào thì đổi trường đó; bio hoặc avatarId = null nghĩa là xóa. */
export type UpdateProfileInput = {
  username?: string;
  bio?: string | null;
  avatarId?: string | null;
};
