import type { AppLogger } from '../types/logger';

/** Default logger: one JSON line per event. Pass pino (or similar) as `logger` in production. */
export class ConsoleLogger implements AppLogger {
  info(context: object, message: string): void {
    console.info(this.line('info', context, message));
  }

  warn(context: object, message: string): void {
    console.warn(this.line('warn', context, message));
  }

  error(context: object, message: string): void {
    console.error(this.line('error', context, message));
  }

  private line(level: string, context: object, message: string): string {
    return JSON.stringify({ level, msg: message, ...context }, (_key, value: unknown) =>
      value instanceof Error ? { name: value.name, message: value.message, stack: value.stack } : value,
    );
  }
}
