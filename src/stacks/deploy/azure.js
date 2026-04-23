module.exports = {
  steps: [
    {
      name: "Azure Login",
      uses: "azure/login@v2",
      with: {
        creds: "${{ secrets.AZURE_CREDENTIALS }}",
      },
    },
    {
      name: "Deploy to Azure Web App",
      uses: "azure/webapps-deploy@v3",
      with: {
        "app-name": "${{ secrets.AZURE_APP_NAME }}",
        "publish-profile": "${{ secrets.AZURE_PUBLISH_PROFILE }}",
      },
    },
  ],
  env: {},
};
