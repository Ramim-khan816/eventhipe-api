import { Pool } from "pg";
import fs from "fs";
import path from "path";
import { env } from "./env";

export const pool = new Pool({
  connectionString: env.databaseUrl,
});

export const initDB = async () => {
  const schemaPath = path.join(process.cwd(), "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf-8");
  await pool.query(sql);
  console.log("Database tables are ready");
};
