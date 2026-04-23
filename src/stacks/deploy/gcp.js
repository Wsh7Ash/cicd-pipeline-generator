module.exports = {
  steps: [
    {
      name: "Authenticate to Google Cloud",
      uses: "google-github-actions/auth@v2",
      with: {
        credentials_json: "${{ secrets.GCP_SA_KEY }}",
      },
    },
    {
      name: "Set up Cloud SDK",
      uses: "google-github-actions/setup-gcloud@v2",
    },
    {
      name: "Deploy to Cloud Run",
      run: "gcloud run deploy ${{ secrets.GCP_SERVICE_NAME }} --region ${{ secrets.GCP_REGION }} --source . --allow-unauthenticated",
    },
  ],
  env: {
    CLOUDSDK_CORE_PROJECT: "${{ secrets.GCP_PROJECT_ID }}",
  },
};
