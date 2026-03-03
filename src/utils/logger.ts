/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import * as core from "@actions/core";

export interface LogContext {
  group?: string;
}

export class Logger {
  private context: LogContext;

  constructor(context: LogContext = {}) {
    this.context = context;
  }

  info(message: string): void {
    core.info(message);
  }

  warn(message: string): void {
    core.warning(message);
  }

  error(message: string): void {
    core.error(message);
  }

  debug(message: string): void {
    core.debug(message);
  }

  startGroup(name: string): void {
    core.startGroup(name);
    this.context.group = name;
  }

  endGroup(): void {
    core.endGroup();
    this.context.group = undefined;
  }

  withGroup<T>(name: string, fn: () => T): T {
    this.startGroup(name);
    try {
      return fn();
    } finally {
      this.endGroup();
    }
  }

  async withGroupAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.startGroup(name);
    try {
      return await fn();
    } finally {
      this.endGroup();
    }
  }
}

export const logger = new Logger();
