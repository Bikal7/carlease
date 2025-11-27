import winston from 'winston';
// Lazy-require rotate transport so the app doesn't crash if it's not installed
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let DailyRotateFile: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  DailyRotateFile = require('winston-daily-rotate-file');
} catch (err) {
  // Module not installed; we'll fall back to console logging only
  // Do not throw here.
}
import path from 'path';
import fs from 'fs';

const { combine, timestamp, printf, colorize, align, json } = winston.format;

const logDir = 'logs';

// Ensure log directory exists
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Define log format
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} ${level}: ${stack || message}`;
});

// Create the logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    json()
  ),
  defaultMeta: { service: 'car-lease-ai-backend' },
  transports: DailyRotateFile
    ? [
        // Write all logs with level `error` and below to `error.log`
        new DailyRotateFile({
          filename: path.join(logDir, 'error-%DATE%.log'),
          level: 'error',
          datePattern: 'YYYY-MM-DD',
          maxSize: '20m',
          maxFiles: '14d',
        }),
        // Write all logs with level `info` and below to `combined.log`
        new DailyRotateFile({
          filename: path.join(logDir, 'combined-%DATE%.log'),
          datePattern: 'YYYY-MM-DD',
          maxSize: '20m',
          maxFiles: '14d',
        }),
      ]
    : [],
  exitOnError: false, // Do not exit on handled exceptions
});

// If we're not in production then log to the `console` with the format:
// `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
if (process.env.NODE_ENV !== 'production' || !DailyRotateFile) {
  logger.add(
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        align(),
        logFormat
      ),
    })
  );
}

// Create a stream for morgan
class LoggerStream {
  write(message: string) {
    logger.info(message.trim());
  }
}

export { logger, LoggerStream };
