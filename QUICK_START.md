# Quick Start Guide

This is a condensed version of the deployment guide for experienced developers.

## Prerequisites

- Node.js 18+, AWS CLI, Vercel CLI
- Firebase project with Firestore
- Discord OAuth app
- AWS account configured

## 1. Firebase Setup

\`\`\`bash
# Create project at console.firebase.google.com
# Enable Firestore
# Download service account JSON
\`\`\`

## 2. Discord OAuth

\`\`\`bash
# Create app at discord.com/developers/applications
# Note Client ID and Client Secret
# Add redirect: https://your-backend.vercel.app/api/auth/discord/callback
\`\`\`

## 3. Deploy Backend to Vercel

\`\`\`bash
cd backend
vercel
# Add environment variables in Vercel dashboard
\`\`\`

## 4. Deploy Frontend to S3 + CloudFront

\`\`\`bash
cd frontend
npm run build

# Create S3 bucket
aws s3 mb s3://dhl-frontend
aws s3api put-bucket-policy --bucket dhl-frontend --policy file://s3-bucket-policy.json

# Upload files
aws s3 sync out/ s3://dhl-frontend --delete

# Create CloudFront distribution
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json
\`\`\`

## 5. Update Environment Variables

Update backend `FRONTEND_URL` with CloudFront domain and redeploy.

## 6. Test

Visit CloudFront URL → Login → Submit package → Create flight → Assign → Complete

Done!
