import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

// AUTHENTICATION: "who are you?"  -> 401 when we can't tell.
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new AppError("Not authenticated", 401);

  let payload;
  try {
    payload = jwt.verify(header.split(" ")[1], process.env.JWT_ACCESS_SECRET);
    console.log("Decoded JWT payload:", payload);
    console.log("User ID from token:", payload.userId);
  } catch (err) {
    throw new AppError(
      err.name === "TokenExpiredError" ? "Token expired" : "Invalid token",
      401
    );
  }

  // Load the user every time so deleted/banned users stop working immediately.
  const user = await User.findById(payload.userId); // payload.id: whatever you put in generateTokens
  if (!user) throw new AppError("User no longer exists", 401);

  req.user = user;
  next();
});

// AUTHORIZATION: "are you allowed?" -> 403 when we know you but you can't.
// Always use AFTER protect: router.post("/", protect, authorize("client"), handler)
export const authorize =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role)
      ? next()
      : next(new AppError("You do not have permission to do this", 403));