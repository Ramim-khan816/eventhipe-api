import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

export const auth = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    if (!header) {
      throw new Error("Authorization token is required");
    }

    const token = header.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      throw new AppError(401, "Authorization token is required");
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch (error) {
      throw new Error("Invalid or expired token");
    }

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      throw new Error("Invalid or expired token");
    }

    req.user = { id: decoded.id, role: decoded.role };

    if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
      throw new Error("You do not have permission to do this");
    }

    next();
  };
};
