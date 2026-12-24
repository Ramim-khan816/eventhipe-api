
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const notFoundHandler = (req: Request,res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    data: null
  });
};


export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {

   
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || null,
      data: null
    });
  }

  // Invalid JSON Error
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
      data: null
    });
  }

  // Duplicate Entry Error
  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "This record already exists",
      data: null
    });
  }

  // Database Validation Error
  if (
    typeof err.code === "string" &&
    (err.code.startsWith("22") || err.code.startsWith("23"))
  ) {
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: [
        {
          field: err.column || err.constraint || "request",
          message: "Invalid or missing value"
        }
      ],
      data: null
    });
  }

  // Internal Server Error
  console.error(err);

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
    data: null
  });
};
