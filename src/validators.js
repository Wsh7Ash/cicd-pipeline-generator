const yaml = require("js-yaml");
const fs = require("fs-extra");

function validateWorkflow(filePath) {
  const issues = [];
  const content = fs.readFileSync(filePath, "utf8");

  let workflow;
  try {
    workflow = yaml.load(content);
  } catch (err) {
    return [`Invalid YAML syntax: ${err.message}`];
  }

  // Check required top-level keys
  if (!workflow.name) {
    issues.push("Missing workflow 'name' field");
  }

  if (!workflow.on) {
    issues.push("Missing 'on' trigger definition");
  }

  if (!workflow.jobs || Object.keys(workflow.jobs).length === 0) {
    issues.push("No jobs defined in workflow");
  }

  // Validate each job
  for (const [jobName, job] of Object.entries(workflow.jobs || {})) {
    if (!job["runs-on"]) {
      issues.push(`Job '${jobName}' missing 'runs-on'`);
    }

    if (!job.steps || job.steps.length === 0) {
      issues.push(`Job '${jobName}' has no steps`);
      continue;
    }

    // Check for checkout step
    const hasCheckout = job.steps.some(
      (s) => s.uses && s.uses.startsWith("actions/checkout")
    );
    if (!hasCheckout) {
      issues.push(`Job '${jobName}' missing checkout step (actions/checkout)`);
    }

    // Validate step references
    job.steps.forEach((step, i) => {
      if (step.uses) {
        const match = step.uses.match(/^([^@]+)@(.+)$/);
        if (!match) {
          issues.push(`Job '${jobName}' step ${i}: action '${step.uses}' missing version tag`);
        }
      }
    });
  }

  // Check for common issues
  if (workflow.jobs) {
    for (const [jobName, job] of Object.entries(workflow.jobs)) {
      if (job.needs) {
        const needs = Array.isArray(job.needs) ? job.needs : [job.needs];
        needs.forEach((dep) => {
          if (!workflow.jobs[dep]) {
            issues.push(`Job '${jobName}' depends on non-existent job '${dep}'`);
          }
        });
      }
    }

    // Check for circular dependencies
    const visited = new Set();
    const recursionStack = new Set();

    function hasCycle(jobName) {
      visited.add(jobName);
      recursionStack.add(jobName);
      const job = workflow.jobs[jobName];
      if (job && job.needs) {
        const needs = Array.isArray(job.needs) ? job.needs : [job.needs];
        for (const dep of needs) {
          if (!visited.has(dep)) {
            if (hasCycle(dep)) return true;
          } else if (recursionStack.has(dep)) {
            return true;
          }
        }
      }
      recursionStack.delete(jobName);
      return false;
    }

    for (const jobName of Object.keys(workflow.jobs)) {
      if (!visited.has(jobName)) {
        if (hasCycle(jobName)) {
          issues.push("Circular dependency detected in job graph");
          break;
        }
      }
    }
  }

  // Security checks
  if (content.includes("${{ secrets.") === false && JSON.stringify(workflow).includes("secrets.")) {
    // OK
  }

  const contentStr = JSON.stringify(workflow);
  if (contentStr.includes("GITHUB_TOKEN") && !contentStr.includes("secrets.GITHUB_TOKEN") && !contentStr.includes("github.token")) {
    issues.push("Hardcoded GITHUB_TOKEN reference — use secrets.GITHUB_TOKEN or ${{ github.token }}");
  }

  return issues;
}

module.exports = { validateWorkflow };
