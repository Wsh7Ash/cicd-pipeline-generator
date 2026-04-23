module.exports = {
  workflowName: "Docker CI/CD",
  mainBranch: "main",
  cacheConfig: null,
  setupSteps: [
    {
      name: "Set up Docker Buildx",
      uses: "docker/setup-buildx-action@v3",
    },
  ],
  lintStep: {
    name: "Lint Dockerfile",
    uses: "hadolint/hadolint-action@v3.1.0",
    with: { "dockerfile": "Dockerfile" },
  },
  buildSteps: [
    {
      name: "Build Docker image",
      run: "docker build -t ${{ github.event.repository.name }}:test .",
    },
  ],
  testStep: null,
  coverageStep: null,
  artifactPath: null,
};
