const yaml = require("js-yaml");
const fs = require("fs-extra");
const path = require("path");
const chalk = require("chalk");

const stackTemplates = {
  node: require("./stacks/node"),
  python: require("./stacks/python"),
  go: require("./stacks/go"),
  java: require("./stacks/java"),
  docker: require("./stacks/docker"),
};

const deployTemplates = {
  aws: require("./stacks/deploy/aws"),
  gcp: require("./stacks/deploy/gcp"),
  azure: require("./stacks/deploy/azure"),
  vercel: require("./stacks/deploy/vercel"),
  netlify: require("./stacks/deploy/netlify"),
};

async function generatePipeline(config) {
  const { stack, deploy, docker, lint, testCoverage, cache, outputDir } = config;

  if (!stackTemplates[stack]) {
    throw new Error(`Unsupported stack: ${stack}. Available: ${Object.keys(stackTemplates).join(", ")}`);
  }

  console.log(chalk.blue(`Generating pipeline for ${chalk.bold(stack)} stack...`));

  const stackTemplate = stackTemplates[stack];

  // Build the workflow
  const workflow = {
    name: stackTemplate.workflowName,
    on: {
      push: {
        branches: [stackTemplate.mainBranch || "main"],
      },
      pull_request: {
        branches: [stackTemplate.mainBranch || "main"],
      },
    },
    permissions: {
      contents: "read",
    },
    jobs: {},
  };

  // Build job
  const buildJob = {
    "runs-on": "ubuntu-latest",
    steps: [
      { name: "Checkout", uses: "actions/checkout@v4" },
    ],
  };

  // Add cache step
  if (cache && stackTemplate.cacheConfig) {
    buildJob.steps.push({
      name: "Cache dependencies",
      uses: "actions/cache@v3",
      with: stackTemplate.cacheConfig,
    });
  }

  // Add setup steps from stack template
  stackTemplate.setupSteps.forEach((step) => buildJob.steps.push(step));

  // Add lint step
  if (lint && stackTemplate.lintStep) {
    buildJob.steps.push(stackTemplate.lintStep);
  }

  // Add build step
  stackTemplate.buildSteps.forEach((step) => buildJob.steps.push(step));

  // Add test step
  if (stackTemplate.testStep) {
    buildJob.steps.push(stackTemplate.testStep);
  }

  // Add coverage
  if (testCoverage && stackTemplate.coverageStep) {
    buildJob.steps.push(stackTemplate.coverageStep);
  }

  // Add artifact upload
  if (stackTemplate.artifactPath) {
    buildJob.steps.push({
      name: "Upload build artifacts",
      uses: "actions/upload-artifact@v4",
      with: {
        name: "build-artifacts",
        path: stackTemplate.artifactPath,
        "retention-days": 5,
      },
    });
  }

  workflow.jobs.build = buildJob;

  // Docker job
  if (docker) {
    workflow.jobs.docker = buildDockerJob(config);
  }

  // Deploy job
  if (deploy) {
    if (!deployTemplates[deploy]) {
      throw new Error(`Unsupported deploy target: ${deploy}. Available: ${Object.keys(deployTemplates).join(", ")}`);
    }
    workflow.jobs.deploy = buildDeployJob(deploy, config);
    workflow.jobs.deploy.needs = docker ? ["docker"] : ["build"];
    workflow.jobs.deploy.if = "github.ref == 'refs/heads/main'";
  }

  // Write workflow file
  const outputPath = path.join(process.cwd(), outputDir, "ci.yml");
  fs.ensureDirSync(path.join(process.cwd(), outputDir));

  const yamlContent = yaml.dump(workflow, { lineWidth: -1, noRefs: true });
  fs.writeFileSync(outputPath, yamlContent, "utf8");

  const stages = ["checkout"];
  if (cache) stages.push("cache");
  stages.push("setup");
  if (lint) stages.push("lint");
  stages.push("build");
  stages.push("test");
  if (testCoverage) stages.push("coverage");
  if (docker) stages.push("docker");
  if (deploy) stages.push("deploy");

  return { outputPath, stages, workflow };
}

function buildDockerJob(config) {
  const { registry, stack } = config;
  const imageName = registry === "ecr"
    ? "${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.${{ secrets.AWS_REGION }}.amazonaws.com/${{ github.event.repository.name }}"
    : registry === "ghcr"
      ? "ghcr.io/${{ github.repository }}"
      : "${{ secrets.DOCKERHUB_USERNAME }}/${{ github.event.repository.name }}";

  return {
    "runs-on": "ubuntu-latest",
    needs: ["build"],
    if: "github.ref == 'refs/heads/main'",
    permissions: {
      contents: "read",
      packages: "write",
    },
    steps: [
      { name: "Checkout", uses: "actions/checkout@v4" },
      {
        name: "Set up Docker Buildx",
        uses: "docker/setup-buildx-action@v3",
      },
      {
        name: "Login to Registry",
        uses:
          registry === "ecr"
            ? "aws-actions/amazon-ecr-login@v2"
            : registry === "ghcr"
              ? "docker/login-action@v3"
              : "docker/login-action@v3",
        with:
          registry === "ecr"
            ? undefined
            : registry === "ghcr"
              ? { registry: "ghcr.io", username: "${{ github.actor }}", password: "${{ secrets.GITHUB_TOKEN }}" }
              : { username: "${{ secrets.DOCKERHUB_USERNAME }}", password: "${{ secrets.DOCKERHUB_TOKEN }}" },
      },
      {
        name: "Build and push",
        uses: "docker/build-push-action@v5",
        with: {
          context: ".",
          push: true,
          tags: `${imageName}:latest,${imageName}:${{ github.sha }}`,
          cache_from: `type=gha`,
          cache_to: `type=gha,mode=max`,
        },
      },
    ],
  };
}

function buildDeployJob(target, config) {
  const template = deployTemplates[target];
  return {
    "runs-on": "ubuntu-latest",
    needs: ["build"],
    if: "github.ref == 'refs/heads/main'",
    steps: [
      { name: "Checkout", uses: "actions/checkout@v4" },
      ...template.steps,
    ],
    env: template.env || {},
  };
}

module.exports = { generatePipeline };
