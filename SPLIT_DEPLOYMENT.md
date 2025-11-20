# Split Deployment Guide

This guide covers deploying the DHL Flying System with the backend on Vercel and frontend on S3+CloudFront.

## Architecture

- **Backend**: Next.js API routes hosted on Vercel (serverless functions)
- **Frontend**: Static Next.js export hosted on S3+CloudFront
- **Database**: Firebase Firestore
- **Authentication**: Discord OAuth

## Prerequisites

1. Firebase project with Firestore enabled
2. Discord OAuth application
3. AWS account with S3 and CloudFront access
4. Vercel account

## Backend Deployment (Vercel)

### 1. Prepare Backend

Navigate to the backend folder and ensure all environment variables are ready.

### 2. Deploy to Vercel

\`\`\`bash
cd backend
vercel
\`\`\`

Or push to GitHub and import in Vercel dashboard.

### 3. Configure Environment Variables in Vercel

Add these in your Vercel project settings:

- `DISCORD_CLIENT_ID` - From Discord Developer Portal
- `DISCORD_CLIENT_SECRET` - From Discord Developer Portal
- `DISCORD_REDIRECT_URI` - https://your-backend.vercel.app/api/auth/discord/callback
- `FRONTEND_URL` - https://your-frontend.cloudfront.net
- `FIREBASE_PROJECT_ID` - From Firebase Console
- `FIREBASE_CLIENT_EMAIL` - From Firebase Service Account
- `FIREBASE_PRIVATE_KEY` - From Firebase Service Account

### 4. Get Backend URL

After deployment, note your Vercel URL: `https://your-backend.vercel.app`

## Frontend Deployment (S3 + CloudFront)

### 1. Configure Frontend

Create `frontend/.env.production`:

\`\`\`
NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
\`\`\`

### 2. Build Static Export

\`\`\`bash
cd frontend
npm install
npm run build
\`\`\`

### 3. Create S3 Bucket

\`\`\`bash
aws s3 mb s3://dhl-frontend
aws s3 website s3://dhl-frontend --index-document index.html --error-document index.html
\`\`\`

### 4. Set Bucket Policy

Create `bucket-policy.json`:

\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::dhl-frontend/*"
    }
  ]
}
\`\`\`

Apply policy:
\`\`\`bash
aws s3api put-bucket-policy --bucket dhl-frontend --policy file://bucket-policy.json
\`\`\`

### 5. Upload to S3

\`\`\`bash
aws s3 sync out/ s3://dhl-frontend --delete
\`\`\`

### 6. Create CloudFront Distribution

\`\`\`bash
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json
\`\`\`

Example `cloudfront-config.json`:

\`\`\`json
{
  "CallerReference": "dhl-frontend-2024",
  "Origins": {
    "Quantity": 1,
    "Items": [
      {
        "Id": "S3-dhl-frontend",
        "DomainName": "dhl-frontend.s3.amazonaws.com",
        "S3OriginConfig": {
          "OriginAccessIdentity": ""
        }
      }
    ]
  },
  "DefaultRootObject": "index.html",
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-dhl-frontend",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": {
      "Quantity": 2,
      "Items": ["GET", "HEAD"]
    },
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": {
        "Forward": "none"
      }
    },
    "MinTTL": 0
  },
  "CustomErrorResponses": {
    "Quantity": 1,
    "Items": [
      {
        "ErrorCode": 404,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 300
      }
    ]
  },
  "Enabled": true
}
\`\`\`

### 7. Configure CORS on Backend

Update backend to allow your CloudFront domain in CORS settings if needed.

## Discord OAuth Configuration

Update Discord OAuth redirect URIs:
- Add: `https://your-backend.vercel.app/api/auth/discord/callback`

## Updates and Redeployments

### Backend Updates
\`\`\`bash
cd backend
git push  # If using GitHub + Vercel integration
# or
vercel --prod
\`\`\`

### Frontend Updates
\`\`\`bash
cd frontend
npm run build
aws s3 sync out/ s3://dhl-frontend --delete
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
\`\`\`

## Testing

1. Visit your CloudFront URL
2. Click "Login with Discord"
3. Should redirect to Discord OAuth
4. After authorization, should redirect back to frontend with session
5. Test package submission and flight management

## Troubleshooting

- **CORS errors**: Check backend allows frontend origin
- **Cookie issues**: Ensure backend sets cookies with proper domain and sameSite settings
- **404 errors**: Verify CloudFront error page configuration
- **Auth not working**: Check Discord redirect URI matches backend URL exactly
\`\`\`

```tsx file="app/page.tsx" isDeleted="true"
...deleted...
