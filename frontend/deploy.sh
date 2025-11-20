#!/bin/bash

# DHL Flying System Frontend Deployment Script
# Usage: ./deploy.sh BUCKET_NAME CLOUDFRONT_DISTRIBUTION_ID

set -e

BUCKET_NAME=$1
DISTRIBUTION_ID=$2

if [ -z "$BUCKET_NAME" ] || [ -z "$DISTRIBUTION_ID" ]; then
  echo "Usage: ./deploy.sh BUCKET_NAME CLOUDFRONT_DISTRIBUTION_ID"
  echo "Example: ./deploy.sh dhl-flying-frontend-prod E1234567890ABC"
  exit 1
fi

echo "Building frontend..."
npm run build

echo "Uploading to S3..."
# Upload assets with long cache
aws s3 sync out/ s3://$BUCKET_NAME \
  --delete \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "*.html" \
  --exclude "*.json"

# Upload HTML/JSON with no cache
aws s3 sync out/ s3://$BUCKET_NAME \
  --delete \
  --cache-control "public, max-age=0, must-revalidate" \
  --exclude "*" \
  --include "*.html" \
  --include "*.json"

echo "Creating CloudFront invalidation..."
aws cloudfront create-invalidation \
  --distribution-id $DISTRIBUTION_ID \
  --paths "/*"

echo "Deployment complete!"
echo "Frontend URL: https://$(aws cloudfront get-distribution --id $DISTRIBUTION_ID --query 'Distribution.DomainName' --output text)"
