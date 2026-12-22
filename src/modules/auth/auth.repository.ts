import { pool } from "../../config/db";

export type User = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
  created_at: Date;
  updated_at: Date;
};

export const findUserByEmail = async (email: string) => {
  const result = await pool.query("SELECT * FROM users WHERE email = LOWER($1)", [email]);
  return result.rows[0] || null;
};

export const createUser = async (
  name: string,
  email: string,
  hashedPassword: string,
  role?: string
) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, LOWER($2), $3, COALESCE($4, 'attendee'))
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role]
  );
  return result.rows[0];
};
