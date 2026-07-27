import type { Request, Response } from "express";
import { registerStudent, registerSponsor, loginStudent, loginSponsor, loginAdmin } from "../services/authService";

export const registerStudentController = async (req: Request, res: Response) => {
  try {
    const result = await registerStudent(req.body);
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message || "Student registration failed" });
  }
};

export const registerSponsorController = async (req: Request, res: Response) => {
  try {
    const result = await registerSponsor(req.body);
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message || "Sponsor registration failed" });
  }
};

export const studentLoginController = async (req: Request, res: Response) => {
  try {
    const result = await loginStudent(req.body);
    res.json(result);
  } catch (error: any) {
    res.status(401).json({ message: error.message || "Invalid email or password" });
  }
};

export const sponsorLoginController = async (req: Request, res: Response) => {
  try {
    const result = await loginSponsor(req.body);
    res.json(result);
  } catch (error: any) {
    res.status(401).json({ message: error.message || "Invalid email or password" });
  }
};

export const adminLoginController = (req: Request, res: Response) => {
  const result = loginAdmin(req.body);
  if (result.ok) {
    res.json(result);
    return;
  }

  res.status(401).json({ message: result.message });
};
