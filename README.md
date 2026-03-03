# RepoPilot

> Intelligent GitHub workflow automation

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org)

RepoPilot is a production-ready GitHub Action written in TypeScript that automates repository governance and developer workflow quality. It helps maintain code standards, enforce conventions, and validate repository structure automatically.

## Features

✨ **PR Auto-Labeler**
- Automatically label pull requests based on file paths, branch names, and PR title keywords
- Fully configurable label rules via `repopilot.config.json`

✅ **Commit Message Validator**
- Enforce Conventional Commits standard (feat:, fix:, chore:, docs:, refactor:, test:, style:, perf:)
- Fail workflow with clear error messages if commits are invalid
- Detailed validation reports

🏗️ **Repository Structure Validator**
- Validate required files (README.md, LICENSE, .gitignore, CONTRIBUTING.md)
- Validate required folder structure (src/, tests/)
- Actionable error logs for missing files/folders

📝 **README Auto-Generator**
- Automatically generate README.md if missing or minimal
- Includes project sections: title, description, installation, usage, contributing, license
- Respects existing comprehensive READMEs

## Installation

### As a GitHub Action

Create `.github/workflows/repopilot.yml`:

```yaml
name: RepoPilot

on:
  pull_request:
    types: [opened, synchronize, reopened]
  push:
    branches:
      - main

jobs:
  repopilot:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: anointedthedeveloper/RepoPilot@main
        with:
          config-path: repopilot.config.json
```

### Development Installation

```bash
git clone https://github.com/anointedthedeveloper/RepoPilot.git
cd RepoPilot
npm install
npm run build
```

## Configuration

Create `repopilot.config.json` in your repository root:

```json
{
  "labelRules": [
    {
      "name": "feature",
      "patterns": {
        "files": ["src/"],
        "branches": ["feature/", "feat/"],
        "titleKeywords": ["feature", "feat"]
      }
    },
    {
      "name": "bug",
      "patterns": {
        "branches": ["fix/"],
        "titleKeywords": ["fix", "bug"]
      }
    }
  ],
  "requiredFiles": ["README.md", "LICENSE", ".gitignore", "CONTRIBUTING.md"],
  "requiredFolders": ["src", "tests"],
  "conventionalCommitTypes": [
    "feat",
    "fix",
    "docs",
    "style",
    "refactor",
    "test",
    "chore",
    "perf"
  ],
  "generateReadme": true
}
```

See [repopilot.config.example.json](repopilot.config.example.json) for a complete example.

## Usage

### Label Pull Requests

RepoPilot automatically labels PRs based on configurable rules:

```typescript
// Matches PR modified files, branch name, or title keywords
// Labels are applied automatically based on repopilot.config.json
```

### Validate Commits

All commit messages in a PR are validated against Conventional Commits format:

```
✓ Commit abc1234: feat(auth)
✓ Commit def5678: fix(login)
✗ Commit ghi9012: invalid format
```

### Validate Structure

Repository structure is automatically validated on every push/PR:

```
✓ Found file: README.md
✓ Found file: LICENSE
✓ Found folder: src/
✗ Missing file: CONTRIBUTING.md
```

### Generate README

If README.md is missing or minimal, RepoPilot generates a complete template automatically.

## Project Structure

```
RepoPilot/
├── .github/
│   └── workflows/
│       └── repopilot.yml
├── src/
│   ├── index.ts
│   ├── features/
│   │   ├── prLabeler.ts
│   │   ├── commitValidator.ts
│   │   ├── structureValidator.ts
│   │   └── readmeGenerator.ts
│   └── utils/
│       ├── logger.ts
│       └── configLoader.ts
├── tests/
├── action.yml
├── package.json
├── tsconfig.json
├── jest.config.js
├── .eslintrc.json
├── repopilot.config.example.json
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

## Development Scripts

```bash
# Build the project
npm run build

# Build in watch mode
npm run dev

# Run linter
npm run lint

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Code Quality

RepoPilot is built with strict TypeScript configuration:

- ✅ Strict type checking enabled
- ✅ No implicit any types
- ✅ Unused variables detection
- ✅ No floating promises
- ✅ ESLint + TypeScript plugin configured
- ✅ Jest for comprehensive testing
- ✅ Proper error handling throughout

## Error Handling

RepoPilot provides clear, actionable error messages:

- Fails gracefully with descriptive messages
- Groups related output for readability
- Logs validation details for debugging
- Sets GitHub action status appropriately

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

---

## Author

**Anointedthedeveloper**  
GitHub: https://github.com/anointedthedeveloper

Created and maintained with ❤️ for the open-source community.
