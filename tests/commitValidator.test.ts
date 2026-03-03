/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

describe("Commit Validator", () => {
  it("should validate conventional commit format", () => {
    const validCommits: string[] = [
      "feat: add new feature",
      "fix: resolve bug",
      "docs: update documentation",
      "refactor: improve code structure",
      "test: add test cases",
      "chore: update dependencies",
      "style: format code",
      "perf: optimize performance",
    ];

    validCommits.forEach((commit: string) => {
      const regex: RegExp =
        /^(feat|fix|docs|style|refactor|test|chore|perf)(\(.+\))?!?:\s.+/;
      expect(regex.test(commit)).toBe(true);
    });
  });

  it("should reject invalid commit format", () => {
    const invalidCommits: string[] = [
      "invalid commit message",
      "add feature",
      "Feature: added new feature",
      "FEAT: all caps",
    ];

    invalidCommits.forEach((commit: string) => {
      const regex: RegExp =
        /^(feat|fix|docs|style|refactor|test|chore|perf)(\(.+\))?!?:\s.+/;
      expect(regex.test(commit)).toBe(false);
    });
  });

  it("should validate commits with scope", () => {
    const scopedCommits: string[] = [
      "feat(auth): add login",
      "fix(api): resolve endpoint",
      "docs(readme): update docs",
    ];

    scopedCommits.forEach((commit: string) => {
      const regex: RegExp =
        /^(feat|fix|docs|style|refactor|test|chore|perf)(\(.+\))?!?:\s.+/;
      expect(regex.test(commit)).toBe(true);
    });
  });

  it("should validate breaking change commits", () => {
    const breakingCommits: string[] = [
      "feat!: breaking change",
      "feat(api)!: breaking API change",
    ];

    breakingCommits.forEach((commit: string) => {
      const regex: RegExp =
        /^(feat|fix|docs|style|refactor|test|chore|perf)(\(.+\))?!?:\s.+/;
      expect(regex.test(commit)).toBe(true);
    });
  });
});
