class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = "Invalid request data") {
    return new ApiError(400, message);
  }

  static unauthorized(message = "Authentication required or invalid credentials") {
    return new ApiError(401, message);
  }

  static forbidden(message = "You do not have permission to perform this action") {
    return new ApiError(403, message);
  }

  static notFound(message = "Requested resource not found") {
    return new ApiError(404, message);
  }

  static conflict(message = "Resource conflict occurred") {
    return new ApiError(409, message);
  }

  static internal(message = "Internal server error") {
    return new ApiError(500, message);
  }
}

export default ApiError;