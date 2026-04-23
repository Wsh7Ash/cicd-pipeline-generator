# CI/CD Pipeline Generator

A powerful CLI tool that generates GitHub Actions CI/CD pipeline configurations based on your project setup. It auto-detects your tech stack and creates optimized workflow files.

## Features

- 🔍 **Auto-detection** of project type (Node.js, Python, Go, Java, Docker, etc.)
- 🏗️ **Multi-stage pipelines** — build, test, lint, deploy
- 🐳 **Docker support** — build & push images to registries
- ☁️ **Cloud deployment** — AWS, GCP, Azure, Vercel, Netlify
- 📦 **Artifact management** — cache & upload build artifacts
- 🔐 **Secret management** — secure credential handling
- 🎯 **Branch-specific workflows** — different pipelines per branch

## Installation

```bash
npm install
npm link
```

## Usage

```bash
# Generate pipeline for current project (auto-detect)
cicd-gen generate

# Generate with specific stack
cicd-gen generate --stack node

# Generate with deployment target
cicd-gen generate --stack node --deploy aws

# Generate Docker build pipeline
cicd-gen generate --stack docker --registry ghcr

# List available stacks and deploy targets
cicd-gen list

# Validate an existing workflow file
cicd-gen validate .github/workflows/ci.yml
```

## Configuration

Create a `.cicdrc.json` in your project root:

```json
{
  "stack": "node",
  "nodeVersion": "20",
  "deploy": "vercel",
  "environments": ["staging", "production"],
  "docker": false,
  "lint": true,
  "testCoverage": true,
  "cache": true
}
```

## Project Structure

```
cicd-pipeline-generator/
├── src/
│   ├── index.js          # CLI entry point
│   ├── generator.js      # Core pipeline generator
│   ├── detector.js       # Project type auto-detection
│   ├── validators.js     # Workflow validation
│   └── stacks/           # Stack-specific templates
│       ├── node.js
│       ├── python.js
│       ├── go.js
│       ├── java.js
│       └── docker.js
├── templates/            # GitHub Actions YAML templates
│   ├── ci.yml
│   ├── cd.yml
│   ├── docker.yml
│   └── release.yml
├── test/
│   └── generator.test.js
├── package.json
└── README.md
```

## License

MIT
