/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import * as fs from "fs";
import * as path from "path";
import * as core from "@actions/core";
import { logger } from "../utils/logger";
import { RepoPilotConfig } from "../utils/configLoader";

interface ValidationReport {
  missingFiles: string[];
  missingFolders: string[];
  isValid: boolean;
}

function checkFileExists(filePath: string): boolean {
  try {
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function checkFolderExists(folderPath: string): boolean {
  try {
    return fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory();
  } catch {
    return false;
  }
}

async function validateStructure(config: RepoPilotConfig): Promise<ValidationReport> {
  const report: ValidationReport = {
    missingFiles: [],
    missingFolders: [],
    isValid: true,
  };

  const requiredFiles: string[] = config.requiredFiles || [];
  const requiredFolders: string[] = config.requiredFolders || [];

  // Check required files
  for (const file of requiredFiles) {
    const filePath: string = path.join(process.cwd(), file);
    if (!checkFileExists(filePath)) {
      report.missingFiles.push(file);
      report.isValid = false;
    } else {
      logger.info(`✓ Found file: ${file}`);
    }
  }

  // Check required folders
  for (const folder of requiredFolders) {
    const folderPath: string = path.join(process.cwd(), folder);
    if (!checkFolderExists(folderPath)) {
      report.missingFolders.push(folder);
      report.isValid = false;
    } else {
      logger.info(`✓ Found folder: ${folder}`);
    }
  }

  return report;
}

export async function validateRepositoryStructure(
  config: RepoPilotConfig
): Promise<void> {
  await logger.withGroupAsync(
    "Validating Repository Structure",
    async () => {
      try {
        const report: ValidationReport = await validateStructure(config);

        if (report.missingFiles.length > 0) {
          logger.warn("Missing required files:");
          report.missingFiles.forEach((file: string) => {
            logger.warn(`  - ${file}`);
          });
        }

        if (report.missingFolders.length > 0) {
          logger.warn("Missing required folders:");
          report.missingFolders.forEach((folder: string) => {
            logger.warn(`  - ${folder}/`);
          });
        }

        if (!report.isValid) {
          const message: string = [
            `Repository structure is invalid.`,
            report.missingFiles.length > 0
              ? `Missing files: ${report.missingFiles.join(", ")}`
              : "",
            report.missingFolders.length > 0
              ? `Missing folders: ${report.missingFolders.join(", ")}`
              : "",
          ]
            .filter((m: string) => m.length > 0)
            .join(" ");

          core.setFailed(message);
        } else {
          logger.info("Repository structure is valid");
        }
      } catch (error) {
        logger.error(
          `Error in validateRepositoryStructure: ${error instanceof Error ? error.message : String(error)}`
        );
        core.setFailed("Repository structure validation failed");
      }
    }
  );
}
