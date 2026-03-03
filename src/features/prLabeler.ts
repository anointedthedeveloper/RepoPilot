/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import * as github from "@actions/github";
import { logger } from "../utils/logger";
import { RepoPilotConfig } from "../utils/configLoader";

interface MinimatchOptions {
  dot?: boolean;
}

interface FileChange {
  filename: string;
  status: string;
}

interface PRContext {
  owner: string;
  repo: string;
  pull_number: number;
  title: string;
  head_ref: string;
  changed_files: FileChange[];
}

function minimatch(filename: string, pattern: string): boolean {
  const regexPattern: string = pattern
    .replace(/\./g, "\\.")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  const regex: RegExp = new RegExp(`^${regexPattern}$`);
  return regex.test(filename);
}

function matchesPattern(value: string, patterns: string[]): boolean {
  return patterns.some((pattern: string) => minimatch(value, pattern));
}

async function getPRContext(octokit: any): Promise<PRContext | null> {
  const context = github.context;

  if (!context.payload.pull_request) {
    logger.warn("No pull request found in context");
    return null;
  }

  const pr = context.payload.pull_request;
  const { owner, repo } = context.repo;

  try {
    const { data: prData } = await octokit.rest.pulls.get({
      owner,
      repo,
      pull_number: pr.number,
    });

    const { data: files } = await octokit.rest.pulls.listFiles({
      owner,
      repo,
      pull_number: pr.number,
    });

    return {
      owner,
      repo,
      pull_number: pr.number,
      title: prData.title,
      head_ref: prData.head.ref,
      changed_files: files,
    };
  } catch (error) {
    logger.error(
      `Failed to fetch PR context: ${error instanceof Error ? error.message : String(error)}`
    );
    return null;
  }
}

function matchesLabelRule(
  rule: any,
  prContext: PRContext
): boolean {
  const { patterns } = rule;

  // Check file patterns
  if (patterns.files && patterns.files.length > 0) {
    const matchedFiles: FileChange[] = prContext.changed_files.filter(
      (file: FileChange) => matchesPattern(file.filename, patterns.files)
    );
    if (matchedFiles.length > 0) {
      return true;
    }
  }

  // Check branch patterns
  if (patterns.branches && patterns.branches.length > 0) {
    if (matchesPattern(prContext.head_ref, patterns.branches)) {
      return true;
    }
  }

  // Check title keywords
  if (patterns.titleKeywords && patterns.titleKeywords.length > 0) {
    const titleLower: string = prContext.title.toLowerCase();
    if (
      patterns.titleKeywords.some((keyword: string) =>
        titleLower.includes(keyword.toLowerCase())
      )
    ) {
      return true;
    }
  }

  return false;
}

export async function labelPullRequest(
  config: RepoPilotConfig
): Promise<void> {
  await logger.withGroupAsync("Labeling Pull Request", async () => {
    try {
      const token: string = process.env.GITHUB_TOKEN || "";
      if (!token) {
        logger.error("GITHUB_TOKEN environment variable not set");
        return;
      }

      const octokit = github.getOctokit(token);
      const prContext: PRContext | null = await getPRContext(octokit);

      if (!prContext) {
        return;
      }

      const labelsToAdd: string[] = [];

      if (config.labelRules && config.labelRules.length > 0) {
        for (const rule of config.labelRules) {
          if (matchesLabelRule(rule, prContext)) {
            labelsToAdd.push(rule.name);
            logger.info(`Rule matched: ${rule.name}`);
          }
        }
      }

      if (labelsToAdd.length > 0) {
        await octokit.rest.issues.addLabels({
          owner: prContext.owner,
          repo: prContext.repo,
          issue_number: prContext.pull_number,
          labels: labelsToAdd,
        });
        logger.info(`Added labels: ${labelsToAdd.join(", ")}`);
      } else {
        logger.info("No matching labels found");
      }
    } catch (error) {
      logger.error(
        `Error in labelPullRequest: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  });
}
