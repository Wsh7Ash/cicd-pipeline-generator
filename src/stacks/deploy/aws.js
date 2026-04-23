module.exports = {
  steps: [
    {
      name: "Configure AWS credentials",
      uses: "aws-actions/configure-aws-credentials@v4",
      with: {
        "aws-access-key-id": "${{ secrets.AWS_ACCESS_KEY_ID }}",
        "aws-secret-access-key": "${{ secrets.AWS_SECRET_ACCESS_KEY }}",
        "aws-region": "${{ secrets.AWS_REGION }}",
      },
    },
    {
      name: "Deploy to AWS",
      run: "aws deploy push --application-name ${{ secrets.AWS_APP_NAME }} --s3-location s3://${{ secrets.AWS_S3_BUCKET }}/app.zip --source . && aws deploy create-deployment --application-name ${{ secrets.AWS_APP_NAME }} --s3-location bucket=${{ secrets.AWS_S3_BUCKET }},key=app.zip,bundleType=zip --deployment-group-name ${{ secrets.AWS_DEPLOYMENT_GROUP }}",
    },
  ],
  env: {
    AWS_REGION: "${{ secrets.AWS_REGION }}",
  },
};
