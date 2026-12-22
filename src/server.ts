import app from "./app";
import { env } from "./config/env";
import { initDB } from "./config/db";

const Server = async () => {
  await initDB();

  app.listen(env.port, () => {
    console.log(`EventHive server is running on port ${env.port}`);
  });
};

Server()

