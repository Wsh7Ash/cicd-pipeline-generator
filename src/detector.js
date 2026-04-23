const fs = require("fs-extra");
const path = require("path");

const detectionRules = [
  {
    name: "node",
    files: ["package.json"],
    check: (dir) => fs.existsSync(path.join(dir, "package.json")),
  },
  {
    name: "python",
    files: ["requirements.txt", "setup.py", "pyproject.toml", "Pipfile"],
    check: (dir) =>
      ["requirements.txt", "setup.py", "pyproject.toml", "Pipfile"].some((f) =>
        fs.existsSync(path.join(dir, f))
      ),
  },
  {
    name: "go",
    files: ["go.mod"],
    check: (dir) => fs.existsSync(path.join(dir, "go.mod")),
  },
  {
    name: "java",
    files: ["pom.xml", "build.gradle", "build.gradle.kts"],
    check: (dir) =>
      ["pom.xml", "build.gradle", "build.gradle.kts"].some((f) =>
        fs.existsSync(path.join(dir, f))
      ),
  },
  {
    name: "docker",
    files: ["Dockerfile"],
    check: (dir) => fs.existsSync(path.join(dir, "Dockerfile")),
  },
];

function detectProject(projectDir) {
  for (const rule of detectionRules) {
    if (rule.check(projectDir)) {
      return rule.name;
    }
  }
  return null;
}

function getProjectDetails(projectDir) {
  const stack = detectProject(projectDir);
  const details = { stack };

  if (stack === "node" && fs.existsSync(path.join(projectDir, "package.json"))) {
    const pkg = fs.readJsonSync(path.join(projectDir, "package.json"));
    details.nodeVersion = pkg.engines?.node || "20";
    details.hasDocker = fs.existsSync(path.join(projectDir, "Dockerfile"));
    details.packageManager = fs.existsSync(path.join(projectDir, "pnpm-lock.yaml"))
      ? "pnpm"
      : fs.existsSync(path.join(projectDir, "yarn.lock"))
        ? "yarn"
        : "npm";
  }

  if (stack === "python") {
    details.pythonVersion = "3.11";
    if (fs.existsSync(path.join(projectDir, "pyproject.toml"))) {
      const content = fs.readFileSync(path.join(projectDir, "pyproject.toml"), "utf8");
      const match = content.match(/python_requires\s*=\s*["']([^"']+)["']/);
      if (match) {
        details.pythonVersion = match[1].replace(">=", "").trim();
      }
    }
  }

  return details;
}

module.exports = { detectProject, getProjectDetails };
