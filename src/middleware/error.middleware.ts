import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
};

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    const body: { success: boolean; message: string; errors?: unknown } = {
      success: false,
      message: err.message,
    };
    if (err.errors) {
      body.errors = err.errors;
    }
    return res.status(err.statusCode).json(body);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
    });
  }

  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "This record already exists",
    });
  }

  if (typeof err.code === "string" && (err.code.startsWith("22") || err.code.startsWith("23"))) {
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: [
        {
          field: err.column || err.constraint || "request",
          message: "Invalid or missing value",
        },
      ],
    });
  }

  console.error(err);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};
