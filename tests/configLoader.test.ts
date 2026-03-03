/**
 * RepoPilot
 * Intelligent GitHub workflow automation
 * 
 * Created by Anointedthedeveloper
 * GitHub: https://github.com/anointedthedeveloper
 */

import { loadConfig, RepoPilotConfig } from "../src/utils/configLoader";

describe("Config Loader", () => {
  it("should load default config when file does not exist", async () => {
    const config: RepoPilotConfig = await loadConfig("non-existent.json");
    expect(config).toBeDefined();
    expect(config.labelRules).toBeDefined();
    expect(config.requiredFiles).toBeDefined();
    expect(config.conventionalCommitTypes).toBeDefined();
  });

  it("should have default label rules", async () => {
    const config: RepoPilotConfig = await loadConfig("non-existent.json");
    expect(config.labelRules).toBeTruthy();
    expect(config.labelRules?.length).toBeGreaterThan(0);
  });

  it("should have default required files", async () => {
    const config: RepoPilotConfig = await loadConfig("non-existent.json");
    expect(config.requiredFiles).toContain("README.md");
    expect(config.requiredFiles).toContain("LICENSE");
  });

  it("should have default conventional commit types", async () => {
    const config: RepoPilotConfig = await loadConfig("non-existent.json");
    expect(config.conventionalCommitTypes).toContain("feat");
    expect(config.conventionalCommitTypes).toContain("fix");
    expect(config.conventionalCommitTypes).toContain("chore");
  });
});
