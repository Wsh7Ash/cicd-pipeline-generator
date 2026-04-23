module.exports = {
  workflowName: "Python CI/CD",
  mainBranch: "main",
  cacheConfig: {
    path: "~/.cache/pip",
    key: "${{ runner.os }}-pip-${{ hashFiles('**/requirements.txt') }}",
    "restore-keys": "${{ runner.os }}-pip-",
  },
  setupSteps: [
    {
      name: "Setup Python",
      uses: "actions/setup-python@v5",
      with: { "python-version": "3.11" },
    },
    {
      name: "Install dependencies",
      run: "pip install -r requirements.txt",
    },
  ],
  lintStep: {
    name: "Lint with flake8",
    run: "pip install flake8 && flake8 . --count --show-source --statistics",
  },
  buildSteps: [{ name: "Build", run: "python setup.py build" }],
  testStep: { name: "Test", run: "pytest" },
  coverageStep: {
    name: "Coverage report",
    run: "pytest --cov --cov-report=xml",
  },
  artifactPath: "dist/",
};
