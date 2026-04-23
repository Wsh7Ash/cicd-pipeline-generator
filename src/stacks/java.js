module.exports = {
  workflowName: "Java CI/CD",
  mainBranch: "main",
  cacheConfig: {
    path: "~/.m2/repository",
    key: "${{ runner.os }}-maven-${{ hashFiles('**/pom.xml') }}",
    "restore-keys": "${{ runner.os }}-maven-",
  },
  setupSteps: [
    {
      name: "Setup JDK",
      uses: "actions/setup-java@v4",
      with: {
        "java-version": "17",
        distribution: "temurin",
      },
    },
    { name: "Cache Maven packages", uses: "actions/cache@v3", with: { path: "~/.m2", key: "${{ runner.os }}-m2-${{ hashFiles('**/pom.xml') }}" } },
  ],
  lintStep: { name: "Lint", run: "mvn checkstyle:check" },
  buildSteps: [{ name: "Build with Maven", run: "mvn -B package --file pom.xml" }],
  testStep: { name: "Test", run: "mvn test" },
  coverageStep: {
    name: "Coverage report",
    run: "mvn jacoco:report",
  },
  artifactPath: "target/*.jar",
};
