const { generatePipeline } = require("../src/generator");
const { detectProject } = require("../src/detector");
const { validateWorkflow } = require("../src/validators");
const fs = require("fs-extra");
const path = require("path");

describe("CI/CD Pipeline Generator", () => {
  describe("detectProject", () => {
    const tmpDir = path.join(__dirname, "tmp");

    afterEach(() => {
      fs.removeSync(tmpDir);
    });

    test("detects Node.js project", () => {
      fs.ensureDirSync(tmpDir);
      fs.writeJsonSync(path.join(tmpDir, "package.json"), { name: "test" });
      expect(detectProject(tmpDir)).toBe("node");
    });

    test("detects Python project", () => {
      fs.ensureDirSync(tmpDir);
      fs.writeFileSync(path.join(tmpDir, "requirements.txt"), "flask");
      expect(detectProject(tmpDir)).toBe("python");
    });

    test("detects Go project", () => {
      fs.ensureDirSync(tmpDir);
      fs.writeFileSync(path.join(tmpDir, "go.mod"), "module test");
      expect(detectProject(tmpDir)).toBe("go");
    });

    test("detects Docker project", () => {
      fs.ensureDirSync(tmpDir);
      fs.writeFileSync(path.join(tmpDir, "Dockerfile"), "FROM node:20");
      expect(detectProject(tmpDir)).toBe("docker");
    });

    test("returns null for unknown project", () => {
      fs.ensureDirSync(tmpDir);
      expect(detectProject(tmpDir)).toBeNull();
    });
  });

  describe("generatePipeline", () => {
    const outputDir = path.join(__dirname, "tmp", "workflows");

    afterEach(() => {
      fs.removeSync(path.join(__dirname, "tmp"));
    });

    test("generates Node.js pipeline", async () => {
      const result = await generatePipeline({
        stack: "node",
        deploy: null,
        docker: false,
        lint: true,
        testCoverage: true,
        cache: true,
        outputDir,
      });
      expect(result.stages).toContain("lint");
      expect(result.stages).toContain("test");
      expect(fs.existsSync(result.outputPath)).toBe(true);
    });

    test("generates Python pipeline", async () => {
      const result = await generatePipeline({
        stack: "python",
        deploy: null,
        docker: false,
        lint: true,
        testCoverage: true,
        cache: true,
        outputDir,
      });
      expect(result.stages).toContain("lint");
      expect(fs.existsSync(result.outputPath)).toBe(true);
    });

    test("generates pipeline with Docker build", async () => {
      const result = await generatePipeline({
        stack: "node",
        deploy: null,
        docker: true,
        registry: "ghcr",
        lint: true,
        testCoverage: false,
        cache: true,
        outputDir,
      });
      expect(result.stages).toContain("docker");
    });

    test("generates pipeline with deploy target", async () => {
      const result = await generatePipeline({
        stack: "node",
        deploy: "vercel",
        docker: false,
        lint: true,
        testCoverage: false,
        cache: true,
        outputDir,
      });
      expect(result.stages).toContain("deploy");
    });

    test("throws for unsupported stack", async () => {
      await expect(
        generatePipeline({
          stack: "ruby",
          deploy: null,
          docker: false,
          lint: true,
          testCoverage: false,
          cache: true,
          outputDir,
        })
      ).rejects.toThrow("Unsupported stack");
    });
  });

  describe("validateWorkflow", () => {
    test("validates correct workflow", () => {
      const tmpFile = path.join(__dirname, "tmp", "valid.yml");
      fs.ensureDirSync(path.join(__dirname, "tmp"));
      fs.writeFileSync(
        tmpFile,
        `name: Test
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo hello
`
      );
      const issues = validateWorkflow(tmpFile);
      expect(issues).toHaveLength(0);
    });

    test("detects missing name", () => {
      const tmpFile = path.join(__dirname, "tmp", "noname.yml");
      fs.ensureDirSync(path.join(__dirname, "tmp"));
      fs.writeFileSync(
        tmpFile,
        `on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
`
      );
      const issues = validateWorkflow(tmpFile);
      expect(issues).toContainEqual(expect.stringContaining("name"));
    });
  });
});
