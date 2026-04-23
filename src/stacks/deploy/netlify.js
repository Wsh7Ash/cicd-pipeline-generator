module.exports = {
  steps: [
    {
      name: "Deploy to Netlify",
      uses: "nwtgck/actions-netlify@v3",
      with: {
        "publish-dir": "./dist",
        "production-branch": "main",
        "production-deploy": "true",
        "deploy-message": "Deploy from GitHub Actions",
      },
      env: {
        NETLIFY_AUTH_TOKEN: "${{ secrets.NETLIFY_AUTH_TOKEN }}",
        NETLIFY_SITE_ID: "${{ secrets.NETLIFY_SITE_ID }}",
      },
    },
  ],
  env: {},
};
