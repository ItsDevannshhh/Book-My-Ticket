import ApiResponse from "../../common/utils/api-response.js";
import * as authService from "./auth.service.js";

const register = async (req, res) => {
  const user = await authService.register(req.body);
  ApiResponse.created(
    res,
    "Registration successful",
    user
  );
};

const login = async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);


  ApiResponse.ok(res, "Login successful", {
    user,
    accessToken,
    refreshToken
  });
};

const refresh = async (req, res) => {
  const authHeader = req.headers.authorization;
  let token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1].trim()
    : authHeader?.trim();

  if (!token) {
    token = req.body?.refreshToken || req.query?.refreshToken;
  }

  if (!token) {
    return res.status(401).json({ message: "Refresh token missing" });
  }

  const { accessToken } = await authService.refresh(token);

  ApiResponse.ok(res, "Token refreshed", {
    accessToken
  });
};

const logout = async (req, res) => {
  await authService.logout(req.user.id);
  ApiResponse.ok(res, "Logged out successfully");
};

export { register, login, refresh, logout };