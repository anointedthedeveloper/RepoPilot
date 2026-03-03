/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import * as fs from "fs";
import * as path from "path";
import { logger } from "../utils/logger";

interface ReadmeMetadata {
  projectName: string;
  description: string;
  repoUrl?: string;
}

function isReadmeMinimal(readmePath: string): boolean {
  try {
    const content: string = fs.readFileSync(readmePath, "utf-8");
    // Consider readme minimal if less than 200 characters
    return content.trim().length < 200;
  } catch {
    return true; // Treat missing file as minimal
  }
}

function generateReadmeContent(metadata: ReadmeMetadata): string {
  const content: string = `# ${metadata.projectName}

${metadata.description}

## Features

- Feature one
- Feature two
- Feature three

## Installation

\`\`\`bash
npm install ${metadata.projectName.toLowerCase()}
\`\`\`

## Usage

\`\`\`typescript
import { /* your exports */ } from '${metadata.projectName.toLowerCase()}';

// Your code here
\`\`\`

## Contributing

Contributions are welcome! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) file for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**Anointedthedeveloper**
GitHub: https://github.com/anointedthedeveloper
`;
  return content;
}

function extractProjectMetadata(): ReadmeMetadata {
  try {
    const packageJsonPath: string = path.join(process.cwd(), "package.json");
    if (fs.existsSync(packageJsonPath)) {
      const packageJson: any = JSON.parse(
        fs.readFileSync(packageJsonPath, "utf-8")
      );
      return {
        projectName: packageJson.name || "MyProject",
        description:
          packageJson.description || "A TypeScript project",
        repoUrl: packageJson.repository?.url,
      };
    }
  } catch (error) {
    logger.debug(
      `Failed to extract package.json metadata: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  return {
    projectName: "MyProject",
    description: "A new project",
  };
}

export async function generateOrUpdateReadme(shouldGenerate: boolean): Promise<void> {
  await logger.withGroupAsync("README Generation", async () => {
    try {
      if (!shouldGenerate) {
        logger.info("README generation is disabled");
        return;
      }

      const readmePath: string = path.join(process.cwd(), "README.md");
      const readmeExists: boolean = fs.existsSync(readmePath);

      if (readmeExists && !isReadmeMinimal(readmePath)) {
        logger.info("README.md exists and appears complete, skipping generation");
        return;
      }

      const metadata: ReadmeMetadata = extractProjectMetadata();
      const content: string = generateReadmeContent(metadata);

      fs.writeFileSync(readmePath, content, "utf-8");

      if (!readmeExists) {
        logger.info("Generated new README.md");
      } else {
        logger.info("Updated minimal README.md");
      }
    } catch (error) {
      logger.error(
        `Error in generateOrUpdateReadme: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  });
}
