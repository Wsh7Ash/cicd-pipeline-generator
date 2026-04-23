module.exports = {
  workflowName: "Node.js CI/CD",
  mainBranch: "main",
  cacheConfig: {
    path: "~/.npm",
    key: "${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}",
    "restore-keys": "${{ runner.os }}-node-",
  },
  setupSteps: [
    {
      name: "Setup Node.js",
      uses: "actions/setup-node@v4",
      with: { "node-version": "20" },
    },
    { name: "Install dependencies", run: "npm ci" },
  ],
  lintStep: { name: "Lint", run: "npm run lint" },
  buildSteps: [{ name: "Build", run: "npm run build" }],
  testStep: { name: "Test", run: "npm test" },
  coverageStep: {
    name: "Coverage report",
    run: "npm run test:coverage --if-present",
  },
  artifactPath: "dist/",
};
