/** The slice of pino the app uses, so services can take a fake in tests. */
export interface AppLogger {
  info(context: object, message: string): void;
  warn(context: object, message: string): void;
  error(context: object, message: string): void;
}
