import app from "./app";
import { env } from "./config/env";
import { initDB } from "./config/db";

const startServer = async () => {
  await initDB();

  app.listen(env.port, () => {
    console.log(`EventHive server is running on port ${env.port}`);
  });
};


