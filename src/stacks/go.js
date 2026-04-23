module.exports = {
  workflowName: "Go CI/CD",
  mainBranch: "main",
  cacheConfig: {
    path: "~/go/pkg/mod",
    key: "${{ runner.os }}-go-${{ hashFiles('**/go.sum') }}",
    "restore-keys": "${{ runner.os }}-go-",
  },
  setupSteps: [
    {
      name: "Setup Go",
      uses: "actions/setup-go@v5",
      with: { "go-version": "1.22" },
    },
    { name: "Download modules", run: "go mod download" },
  ],
  lintStep: {
    name: "Lint",
    uses: "golangci/golangci-lint-action@v4",
    with: { version: "v1.57" },
  },
  buildSteps: [{ name: "Build", run: "go build -v ./..." }],
  testStep: { name: "Test", run: "go test -v ./..." },
  coverageStep: {
    name: "Coverage report",
    run: "go test -coverprofile=coverage.out ./... && go tool cover -func=coverage.out",
  },
  artifactPath: null,
};
