// Simple logging utility without external dependencies
// Logs with timestamp and severity level

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

const getTimestamp = (): string => {
  return new Date().toISOString();
};

const formatLog = (level: LogLevel, message: string, meta?: any): string => {
  const timestamp = getTimestamp();
  let logMessage = `[${timestamp}] [${level}] ${message}`;

  if (meta) {
    logMessage += `\n${JSON.stringify(meta, null, 2)}`;
  }

  return logMessage;
};

export const logger = {
  info: (message: string, meta?: any) => {
    console.log(formatLog('INFO', message, meta));
  },

  warn: (message: string, meta?: any) => {
    console.warn(formatLog('WARN', message, meta));
  },

  error: (message: string, error?: any, meta?: any) => {
    const errorDetails = error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
          ...meta,
        }
      : { error, ...meta };

    console.error(formatLog('ERROR', message, errorDetails));
  },

  debug: (message: string, meta?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(formatLog('DEBUG', message, meta));
    }
  },
};
