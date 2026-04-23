const stacks = [
  { name: "node", description: "Node.js with npm/yarn/pnpm" },
  { name: "python", description: "Python with pip/poetry" },
  { name: "go", description: "Go modules" },
  { name: "java", description: "Java with Maven/Gradle" },
  { name: "docker", description: "Docker container builds" },
];

const deploys = [
  { name: "aws", description: "Amazon Web Services (S3, ECS, CodeDeploy)" },
  { name: "gcp", description: "Google Cloud Platform (Cloud Run)" },
  { name: "azure", description: "Microsoft Azure (Web Apps)" },
  { name: "vercel", description: "Vercel (frontend/serverless)" },
  { name: "netlify", description: "Netlify (static sites/JAMstack)" },
];

const registries = [
  { name: "ghcr", description: "GitHub Container Registry" },
  { name: "dockerhub", description: "Docker Hub" },
  { name: "ecr", description: "Amazon Elastic Container Registry" },
];

function listStacks() {
  return { stacks, deploys, registries };
}

module.exports = { listStacks };
