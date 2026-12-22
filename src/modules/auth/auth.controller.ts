import express, { type Request, type Response } from "express"
 
import { sendResponse } from "../../utils/sendResponse";
import * as authService from "./auth.service";

export const signup = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body || {};
  const user = await authService.signup({ name, email, password, role });
  sendResponse(res, 201, "User registered successfully", user);
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  const result = await authService.login(email, password);


  sendResponse(res, 200, "Login successful", result);
};
