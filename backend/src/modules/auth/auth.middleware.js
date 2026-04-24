import { verifyAccessToken } from "../../common/utils/jwt.utils.js";

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  let token;

  if (typeof authHeader === "string") {
    token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1].trim()
      : authHeader.trim();
  }

  if (!token) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  try {
    const decoded = verifyAccessToken(token);

    req.user = {
      id: decoded.id,
      first_name: decoded.first_name,
    };

    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

export default authenticate;