 import dotenv from "dotenv";

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
const jwtSecret = process.env.JWT_SECRET;

export const env = {
  port: Number(process.env.PORT) || 5000,
  databaseUrl: databaseUrl,
  jwtSecret: jwtSecret as string,
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || "7d") as `${number}`,
};