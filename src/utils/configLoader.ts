/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import * as fs from "fs";
import * as path from "path";
import { logger } from "./logger";

export interface LabelRule {
  name: string;
  patterns: {
    files?: string[];
    branches?: string[];
    titleKeywords?: string[];
  };
}

export interface RepoPilotConfig {
  labelRules?: LabelRule[];
  requiredFiles?: string[];
  requiredFolders?: string[];
  conventionalCommitTypes?: string[];
  generateReadme?: boolean;
}

const DEFAULT_CONFIG: RepoPilotConfig = {
  labelRules: [
    {
      name: "documentation",
      patterns: {
        files: ["docs/", "README.md"],
        branches: ["docs/", "doc-"],
        titleKeywords: ["docs", "documentation"],
      },
    },
    {
      name: "bug",
      patterns: {
        branches: ["fix/"],
        titleKeywords: ["fix", "bug"],
      },
    },
    {
      name: "feature",
      patterns: {
        branches: ["feature/", "feat/"],
        titleKeywords: ["feature", "feat"],
      },
    },
    {
      name: "chore",
      patterns: {
        branches: ["chore/"],
        titleKeywords: ["chore"],
      },
    },
  ],
  requiredFiles: ["README.md", "LICENSE", ".gitignore", "CONTRIBUTING.md"],
  requiredFolders: ["src", "tests"],
  conventionalCommitTypes: [
    "feat",
    "fix",
    "docs",
    "style",
    "refactor",
    "test",
    "chore",
    "perf",
  ],
  generateReadme: true,
};

export async function loadConfig(
  configPath: string = "repopilot.config.json"
): Promise<RepoPilotConfig> {
  try {
    if (!fs.existsSync(configPath)) {
      logger.debug(`Config file not found at ${configPath}, using defaults`);
      return DEFAULT_CONFIG;
    }

    const content: string = fs.readFileSync(configPath, "utf-8");
    const userConfig: Partial<RepoPilotConfig> = JSON.parse(content);

    const mergedConfig: RepoPilotConfig = {
      ...DEFAULT_CONFIG,
      ...userConfig,
    };

    logger.info(`Loaded configuration from ${configPath}`);
    return mergedConfig;
  } catch (error) {
    logger.error(
      `Failed to load config: ${error instanceof Error ? error.message : String(error)}`
    );
    return DEFAULT_CONFIG;
  }
}

export function resolveConfigPath(workingDirectory: string): string {
  const configPath: string = path.join(
    workingDirectory,
    "repopilot.config.json"
  );
  return configPath;
}
