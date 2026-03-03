/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import * as github from "@actions/github";
import * as core from "@actions/core";
import { logger } from "../utils/logger";
import { RepoPilotConfig } from "../utils/configLoader";

interface CommitMessage {
  sha: string;
  message: string;
  author: string;
}

interface CommitValidationResult {
  isValid: boolean;
  errors: string[];
}

const CONVENTIONAL_COMMIT_REGEX: RegExp =
  /^(feat|fix|docs|style|refactor|test|chore|perf)(\(.+\))?!?:\s.+/;

function parseCommitMessage(message: string): {
  type: string | null;
  scope: string | null;
  subject: string;
} {
  const lines: string[] = message.split("\n");
  const firstLine: string = lines[0];

  const match: RegExpMatchArray | null = firstLine.match(
    /^(\w+)(?:\(([^)]+)\))?!?:\s(.+)$/
  );

  if (match) {
    return {
      type: match[1],
      scope: match[2] || null,
      subject: match[3],
    };
  }

  return {
    type: null,
    scope: null,
    subject: firstLine,
  };
}

function validateConventionalCommit(
  message: string,
  allowedTypes: string[]
): CommitValidationResult {
  const errors: string[] = [];

  if (!message || message.trim().length === 0) {
    errors.push("Commit message is empty");
    return { isValid: false, errors };
  }

  if (!CONVENTIONAL_COMMIT_REGEX.test(message)) {
    errors.push(
      `Commit message does not follow Conventional Commits format. Expected: <type>(<scope>): <subject>`
    );
    return { isValid: false, errors };
  }

  const parsed = parseCommitMessage(message);

  if (parsed.type && !allowedTypes.includes(parsed.type)) {
    errors.push(
      `Invalid commit type '${parsed.type}'. Allowed types: ${allowedTypes.join(", ")}`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

async function getCommitMessages(octokit: any): Promise<CommitMessage[]> {
  const context = github.context;

  if (!context.payload.pull_request) {
    logger.warn("No pull request found in context");
    return [];
  }

  const { owner, repo } = context.repo;
  const pr = context.payload.pull_request;

  try {
    const { data: commits } = await octokit.rest.pulls.listCommits({
      owner,
      repo,
      pull_number: pr.number,
    });

    return commits.map((commit: any) => ({
      sha: commit.sha,
      message: commit.commit.message,
      author: commit.commit.author.name,
    }));
  } catch (error) {
    logger.error(
      `Failed to fetch commits: ${error instanceof Error ? error.message : String(error)}`
    );
    return [];
  }
}

export async function validateCommitMessages(
  config: RepoPilotConfig
): Promise<void> {
  await logger.withGroupAsync("Validating Commit Messages", async () => {
    try {
      const token: string = process.env.GITHUB_TOKEN || "";
      if (!token) {
        logger.error("GITHUB_TOKEN environment variable not set");
        return;
      }

      const octokit = github.getOctokit(token);
      const commits: CommitMessage[] = await getCommitMessages(octokit);

      if (commits.length === 0) {
        logger.info("No commits found to validate");
        return;
      }

      const allowedTypes: string[] =
        config.conventionalCommitTypes ||
        [
          "feat",
          "fix",
          "docs",
          "style",
          "refactor",
          "test",
          "chore",
          "perf",
        ];

      let hasErrors: boolean = false;

      for (const commit of commits) {
        const result: CommitValidationResult = validateConventionalCommit(
          commit.message,
          allowedTypes
        );

        if (!result.isValid) {
          hasErrors = true;
          logger.error(`Commit ${commit.sha.substring(0, 7)} by ${commit.author}:`);
          result.errors.forEach((error: string) => logger.error(`  - ${error}`));
          logger.error(`  Message: ${commit.message.split("\n")[0]}`);
        } else {
          const parsed = parseCommitMessage(commit.message);
          logger.info(
            `✓ Commit ${commit.sha.substring(0, 7)}: ${parsed.type}${parsed.scope ? `(${parsed.scope})` : ""}`
          );
        }
      }

      if (hasErrors) {
        core.setFailed("Some commits do not follow Conventional Commits format");
      } else {
        logger.info("All commits follow Conventional Commits format");
      }
    } catch (error) {
      logger.error(
        `Error in validateCommitMessages: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  });
}
