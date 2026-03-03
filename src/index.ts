/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import * as core from "@actions/core";
import { logger } from "./utils/logger";
import { loadConfig, resolveConfigPath } from "./utils/configLoader";
import { labelPullRequest } from "./features/prLabeler";
import { validateCommitMessages } from "./features/commitValidator";
import { validateRepositoryStructure } from "./features/structureValidator";
import { generateOrUpdateReadme } from "./features/readmeGenerator";

async function run(): Promise<void> {
  try {
    logger.info("🚀 RepoPilot started");

    // Load configuration
    const configPath: string = resolveConfigPath(process.cwd());
    const config = await loadConfig(configPath);

    // Run features based on event type
    const eventName: string = process.env.GITHUB_EVENT_NAME || "";

    logger.info(`Event: ${eventName}`);

    if (eventName === "pull_request") {
      logger.info("Processing pull request");
      await labelPullRequest(config);
      await validateCommitMessages(config);
    }

    if (eventName === "push") {
      logger.info("Processing push event");
      await validateRepositoryStructure(config);
      await generateOrUpdateReadme(config.generateReadme ?? true);
    }

    // Always validate structure on any event
    if (eventName === "pull_request" || eventName === "push") {
      await validateRepositoryStructure(config);
    }

    logger.info("✅ RepoPilot completed successfully");
  } catch (error) {
    const message: string =
      error instanceof Error ? error.message : String(error);
    logger.error(`Unexpected error: ${message}`);
    core.setFailed(message);
  }
}

run().catch((error: Error) => {
  logger.error(`Fatal error: ${error.message}`);
  process.exit(1);
});
