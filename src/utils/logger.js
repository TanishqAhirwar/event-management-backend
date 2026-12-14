const formatMessage = (level, message, meta = null) => {
  const timestamp = new Date().toISOString();
  const base = `[${timestamp}] [${level}] ${message}`;

  if (meta === null || meta === undefined) {
    return base;
  }

  if (meta instanceof Error) {
    return `${base}\n${meta.stack || meta.message}`;
  }

  try {
    return `${base} ${JSON.stringify(meta)}`;
  } catch {
    return `${base} [Unable to serialize log metadata]`;
  }
};

const logger = {
  info(message, meta = null) {
    console.log(formatMessage("INFO", message, meta));
  },

  warn(message, meta = null) {
    console.warn(formatMessage("WARN", message, meta));
  },

  error(message, meta = null) {
    console.error(formatMessage("ERROR", message, meta));
  },
};

export default logger;
