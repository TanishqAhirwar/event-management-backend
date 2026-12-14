import "dotenv/config";
import app from "./app.js";
import connectDB from "./src/config/database.config.js";
import logger from "./src/utils/logger.js";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      logger.info(`Server is running at port: ${PORT}`);
    });
  } catch (error) {
    logger.error("Server startup failed", error);
    process.exit(1);
  }
};

startServer();
