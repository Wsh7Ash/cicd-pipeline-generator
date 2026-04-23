#!/usr/bin/env node

const { Command } = require("commander");
const chalk = require("chalk");
const { generatePipeline } = require("./generator");
const { detectProject } = require("./detector");
const { validateWorkflow } = require("./validators");
const { listStacks } = require("./stacks");
const inquirer = require("inquirer");
const fs = require("fs-extra");
const path = require("path");

const program = new Command();

program
  .name("cicd-gen")
  .description("Generate GitHub Actions CI/CD pipeline configurations")
  .version("1.0.0");

program
  .command("generate")
  .description("Generate a CI/CD pipeline for your project")
  .option("-s, --stack <stack>", "Tech stack (node, python, go, java, docker)")
  .option("-d, --deploy <target>", "Deploy target (aws, gcp, azure, vercel, netlify)")
  .option("-r, --registry <registry>", "Docker registry (ghcr, dockerhub, ecr)")
  .option("--docker", "Include Docker build step")
  .option("--lint", "Include linting step", true)
  .option("--test-coverage", "Include test coverage", true)
  .option("--cache", "Enable dependency caching", true)
  .option("-o, --output <dir>", "Output directory", ".github/workflows")
  .action(async (options) => {
    try {
      let stack = options.stack;
      if (!stack) {
        const detected = detectProject(process.cwd());
        if (detected) {
          console.log(chalk.cyan(`Detected stack: ${chalk.bold(detected)}`));
          const { confirm } = await inquirer.prompt([
            {
              type: "confirm",
              name: "confirm",
              message: `Use detected stack "${detected}"?`,
              default: true,
            },
          ]);
          if (confirm) {
            stack = detected;
          } else {
            const { chosen } = await inquirer.prompt([
              {
                type: "list",
                name: "chosen",
                message: "Select your stack:",
                choices: ["node", "python", "go", "java", "docker"],
              },
            ]);
            stack = chosen;
          }
        } else {
          const { chosen } = await inquirer.prompt([
            {
              type: "list",
              name: "chosen",
              message: "Could not auto-detect stack. Select your stack:",
              choices: ["node", "python", "go", "java", "docker"],
            },
          ]);
          stack = chosen;
        }
      }

      const config = {
        stack,
        deploy: options.deploy || null,
        registry: options.registry || null,
        docker: options.docker || false,
        lint: options.lint,
        testCoverage: options.testCoverage,
        cache: options.cache,
        outputDir: options.output,
      };

      // Check for .cicdrc.json
      const cicdrcPath = path.join(process.cwd(), ".cicdrc.json");
      if (fs.existsSync(cicdrcPath)) {
        const rcConfig = fs.readJsonSync(cicdrcPath);
        Object.assign(config, rcConfig);
        console.log(chalk.gray("Loaded configuration from .cicdrc.json"));
      }

      const result = await generatePipeline(config);
      console.log(chalk.green("\n✓ Pipeline generated successfully!"));
      console.log(chalk.gray(`  Output: ${result.outputPath}`));
      console.log(
        chalk.gray(`  Stages: ${result.stages.join(" → ")}`)
      );
    } catch (err) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program
  .command("validate <file>")
  .description("Validate an existing GitHub Actions workflow file")
  .action((file) => {
    try {
      const filePath = path.resolve(file);
      if (!fs.existsSync(filePath)) {
        console.error(chalk.red(`File not found: ${filePath}`));
        process.exit(1);
      }

      const issues = validateWorkflow(filePath);
      if (issues.length === 0) {
        console.log(chalk.green("✓ Workflow file is valid"));
      } else {
        console.log(chalk.yellow(`Found ${issues.length} issue(s):`));
        issues.forEach((issue) => {
          console.log(chalk.yellow(`  ⚠ ${issue}`));
        });
      }
    } catch (err) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program
  .command("list")
  .description("List available stacks and deploy targets")
  .action(() => {
    const stacks = listStacks();
    console.log(chalk.cyan("\nAvailable Stacks:"));
    stacks.stacks.forEach((s) => {
      console.log(chalk.white(`  • ${s.name} — ${s.description}`));
    });
    console.log(chalk.cyan("\nDeploy Targets:"));
    stacks.deploys.forEach((d) => {
      console.log(chalk.white(`  • ${d.name} — ${d.description}`));
    });
    console.log(chalk.cyan("\nDocker Registries:"));
    stacks.registries.forEach((r) => {
      console.log(chalk.white(`  • ${r.name} — ${r.description}`));
    });
  });

program.parse();
