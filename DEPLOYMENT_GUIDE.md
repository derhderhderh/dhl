# DHL Flying System - Complete Deployment Guide

This comprehensive guide covers every step to deploy the DHL Flying System with backend on Vercel and frontend on AWS S3+CloudFront.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Firebase Setup](#firebase-setup)
3. [Discord OAuth Setup](#discord-oauth-setup)
4. [Backend Deployment (Vercel)](#backend-deployment-vercel)
5. [Frontend Deployment (S3 + CloudFront)](#frontend-deployment-s3--cloudfront)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, ensure you have:

- Node.js 18+ installed
- Git installed
- GitHub account
- Vercel account (free tier works)
- AWS account with billing enabled
- Discord account
- Firebase account (free Spark plan works)

Install AWS CLI:
\`\`\`bash
# macOS
brew install awscli

# Windows
choco install awscli

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
\`\`\`

Configure AWS CLI:
\`\`\`bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Enter your default region (e.g., us-east-1)
# Enter output format: json
\`\`\`

---

## Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `dhl-flying-system`
4. Disable Google Analytics (optional)
5. Click "Create project"

### Step 2: Enable Firestore Database

1. In Firebase Console, navigate to "Firestore Database"
2. Click "Create database"
3. Select "Start in production mode"
4. Choose a Cloud Firestore location (e.g., `us-central`)
5. Click "Enable"

### Step 3: Create Service Account

1. Go to Project Settings (gear icon) → "Service accounts"
2. Click "Generate new private key"
3. Save the JSON file securely
4. Open the JSON file and note these values:
   - `project_id` (e.g., `dhl-flying-system`)
   - `client_email` (e.g., `firebase-adminsdk-xxxxx@dhl-flying-system.iam.gserviceaccount.com`)
   - `private_key` (long string starting with `-----BEGIN PRIVATE KEY-----`)

### Step 4: Configure Firestore Security Rules

1. In Firestore Database, go to "Rules" tab
2. Replace with the following rules:

\`\`\`javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    match /packages/{packageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    match /flights/{flightId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
\`\`\`

3. Click "Publish"

---

## Discord OAuth Setup

### Step 1: Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Name it: `DHL Flying System`
4. Click "Create"

### Step 2: Configure OAuth2

1. Navigate to "OAuth2" → "General"
2. Note your **Client ID** (e.g., `1234567890123456789`)
3. Click "Reset Secret" to generate a **Client Secret** (save this securely)
4. Add Redirect URL (you'll update this later):
   - For now: `http://localhost:3000/api/auth/discord/callback`

### Step 3: Set Bot Permissions (Optional)

If you want to run the Discord bot later:
1. Go to "Bot" section
2. Click "Add Bot"
3. Enable required permissions
4. Save the bot token securely

---

## Backend Deployment (Vercel)

### Step 1: Prepare Backend Code

1. Clone your repository or navigate to project:
\`\`\`bash
git clone <your-repo-url>
cd dhl-flying-system
\`\`\`

2. Navigate to backend folder:
\`\`\`bash
cd backend
\`\`\`

### Step 2: Test Backend Locally

1. Create `backend/.env.local`:
\`\`\`env
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_REDIRECT_URI=http://localhost:3000/api/auth/discord/callback
FRONTEND_URL=http://localhost:3001
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----\n"
\`\`\`

2. Install dependencies and test:
\`\`\`bash
npm install
npm run dev
\`\`\`

3. Visit `http://localhost:3000/api/user` - should return 401 (expected)

### Step 3: Push to GitHub

1. Create a new repository on GitHub
2. Push your code:
\`\`\`bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/dhl-flying-system.git
git push -u origin main
\`\`\`

### Step 4: Deploy to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. In "Configure Project":
   - **Root Directory**: Select `backend`
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. Click "Deploy"

### Step 5: Add Environment Variables to Vercel

1. After deployment, go to Project Settings → "Environment Variables"
2. Add each variable for Production, Preview, and Development:

| Variable Name | Value | Example |
|--------------|-------|---------|
| `DISCORD_CLIENT_ID` | Your Discord Client ID | `1234567890123456789` |
| `DISCORD_CLIENT_SECRET` | Your Discord Client Secret | `abc123xyz456` |
| `DISCORD_REDIRECT_URI` | Your Vercel domain + callback path | `https://your-backend.vercel.app/api/auth/discord/callback` |
| `FRONTEND_URL` | Your CloudFront URL (add later) | `https://d1234567890.cloudfront.net` |
| `FIREBASE_PROJECT_ID` | From Firebase JSON | `dhl-flying-system` |
| `FIREBASE_CLIENT_EMAIL` | From Firebase JSON | `firebase-adminsdk-xxxxx@...` |
| `FIREBASE_PRIVATE_KEY` | From Firebase JSON (wrap in quotes) | `"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"` |

3. Click "Save" for each variable
4. Redeploy your project to apply the variables

### Step 6: Get Your Backend URL

1. In Vercel dashboard, find your deployment URL
2. It will look like: `https://your-backend.vercel.app`
3. Save this URL - you'll need it for frontend configuration

### Step 7: Update Discord OAuth Redirect URI

1. Go back to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application
3. Navigate to OAuth2 → General
4. Add new Redirect URL:
   - `https://your-backend.vercel.app/api/auth/discord/callback`
5. Save changes

---

## Frontend Deployment (S3 + CloudFront)

### Step 1: Configure Frontend

1. Navigate to frontend folder:
\`\`\`bash
cd ../frontend
\`\`\`

2. Create `frontend/.env.production`:
\`\`\`env
NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
\`\`\`

### Step 2: Build Static Export

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Build the production bundle:
\`\`\`bash
npm run build
\`\`\`

This creates an `out/` directory with static files.

### Step 3: Create S3 Bucket

1. Choose a unique bucket name (e.g., `dhl-flying-frontend-prod`)

2. Create the bucket:
\`\`\`bash
aws s3 mb s3://dhl-flying-frontend-prod --region us-east-1
\`\`\`

3. Enable static website hosting:
\`\`\`bash
aws s3 website s3://dhl-flying-frontend-prod \
  --index-document index.html \
  --error-document index.html
\`\`\`

### Step 4: Configure S3 Bucket Policy

1. Create `s3-bucket-policy.json`:
\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::dhl-flying-frontend-prod/*"
    }
  ]
}
\`\`\`

2. Apply the policy:
\`\`\`bash
aws s3api put-bucket-policy \
  --bucket dhl-flying-frontend-prod \
  --policy file://s3-bucket-policy.json
\`\`\`

### Step 5: Upload Files to S3

\`\`\`bash
aws s3 sync out/ s3://dhl-flying-frontend-prod \
  --delete \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "*.html" \
  --exclude "*.json"

aws s3 sync out/ s3://dhl-flying-frontend-prod \
  --delete \
  --cache-control "public, max-age=0, must-revalidate" \
  --exclude "*" \
  --include "*.html" \
  --include "*.json"
\`\`\`

This sets proper cache headers: long cache for assets, no cache for HTML.

### Step 6: Create CloudFront Distribution

1. Create `cloudfront-config.json`:
\`\`\`json
{
  "CallerReference": "dhl-flying-frontend-2024-12-20",
  "Comment": "DHL Flying System Frontend",
  "Enabled": true,
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 1,
    "Items": [
      {
        "Id": "S3-dhl-flying-frontend",
        "DomainName": "dhl-flying-frontend-prod.s3.us-east-1.amazonaws.com",
        "S3OriginConfig": {
          "OriginAccessIdentity": ""
        }
      }
    ]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-dhl-flying-frontend",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": {
      "Quantity": 2,
      "Items": ["GET", "HEAD"],
      "CachedMethods": {
        "Quantity": 2,
        "Items": ["GET", "HEAD"]
      }
    },
    "Compress": true,
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": {
        "Forward": "none"
      }
    },
    "MinTTL": 0,
    "DefaultTTL": 86400,
    "MaxTTL": 31536000
  },
  "CustomErrorResponses": {
    "Quantity": 2,
    "Items": [
      {
        "ErrorCode": 403,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 300
      },
      {
        "ErrorCode": 404,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 300
      }
    ]
  },
  "PriceClass": "PriceClass_100"
}
\`\`\`

2. Create the distribution:
\`\`\`bash
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
\`\`\`

3. Note the distribution ID and domain name from the output:
\`\`\`json
{
  "Distribution": {
    "Id": "E1234567890ABC",
    "DomainName": "d1234567890.cloudfront.net",
    ...
  }
}
\`\`\`

### Step 7: Update Backend Environment Variables

1. Go back to Vercel dashboard → Your backend project
2. Navigate to Settings → Environment Variables
3. Update `FRONTEND_URL` to your CloudFront domain:
   - `https://d1234567890.cloudfront.net`
4. Redeploy the backend to apply changes

### Step 8: Wait for CloudFront Propagation

CloudFront distributions take 15-30 minutes to deploy globally. Check status:
\`\`\`bash
aws cloudfront get-distribution --id E1234567890ABC | grep Status
\`\`\`

Wait until status shows "Deployed".

### Step 9: Test Your Frontend

Visit your CloudFront URL: `https://d1234567890.cloudfront.net`

You should see the DHL Flying System login page.

---

## Testing

### Test Authentication Flow

1. Visit your CloudFront URL
2. Click "Login with Discord"
3. You should be redirected to Discord OAuth
4. Authorize the application
5. You should be redirected back to the frontend with user data displayed

### Test Package Submission

1. After logging in, navigate to "Submit Package"
2. Fill in package details:
   - From: `New York`
   - To: `Los Angeles`
   - Weight: `5.5`
3. Click "Submit Package"
4. Package should appear in your package list with "pending" status

### Test Admin Functions (First User)

The first user to log in automatically becomes an admin.

1. Navigate to "Admin" section
2. Create a flight:
   - Flight Number: `DHL001`
   - From: `New York`
   - To: `Los Angeles`
   - Departure: Select a future date/time
3. Click "Create Flight"
4. Assign your pending package to the flight
5. Complete the flight
6. Verify loyalty points were awarded

### Test API Endpoints Directly

\`\`\`bash
# Test health check
curl https://your-backend.vercel.app/api/user

# Should return 401 (expected, no auth)
\`\`\`

---

## Troubleshooting

### CORS Errors

**Problem**: Frontend shows CORS errors in console

**Solution**:
1. Verify `FRONTEND_URL` in backend environment variables matches your CloudFront domain exactly
2. Check backend deployment logs in Vercel
3. Ensure no trailing slashes in URLs

### Cookie Not Saving

**Problem**: Login redirects but user not authenticated

**Solution**:
1. Check browser console for cookie warnings
2. Backend may need `sameSite: 'none'` and `secure: true` for cross-domain cookies
3. Verify CloudFront is serving over HTTPS

### 404 Errors on Frontend Routes

**Problem**: Refreshing page shows 404

**Solution**:
1. Verify CloudFront custom error responses are configured
2. Both 403 and 404 should return `/index.html` with 200 status
3. Recreate CloudFront distribution if needed

### Discord OAuth Fails

**Problem**: "Invalid redirect_uri" error

**Solution**:
1. Check Discord Developer Portal → OAuth2 → Redirects
2. Ensure redirect URI matches EXACTLY: `https://your-backend.vercel.app/api/auth/discord/callback`
3. No trailing slashes
4. HTTPS required for production

### Firebase Permission Denied

**Problem**: API returns "Missing or insufficient permissions"

**Solution**:
1. Check Firestore security rules are published
2. Verify `FIREBASE_PRIVATE_KEY` includes line breaks: `\n`
3. Check Firebase service account has Firestore permissions
4. View Firestore rules tab for denied requests

### CloudFront Shows Old Content

**Problem**: Updates not showing on frontend

**Solution**:
1. Create an invalidation:
\`\`\`bash
aws cloudfront create-invalidation \
  --distribution-id E1234567890ABC \
  --paths "/*"
\`\`\`

2. Wait 5-10 minutes for invalidation to complete

### Vercel Build Fails

**Problem**: Backend deployment fails

**Solution**:
1. Check Vercel build logs
2. Verify `backend/package.json` has correct dependencies
3. Ensure Node.js version is 18+
4. Check environment variables are set correctly

---

## Updates and Redeployments

### Update Backend

1. Make code changes
2. Commit and push to GitHub:
\`\`\`bash
git add .
git commit -m "Update backend"
git push
\`\`\`
3. Vercel automatically redeploys

Or deploy manually:
\`\`\`bash
cd backend
vercel --prod
\`\`\`

### Update Frontend

1. Make code changes
2. Rebuild:
\`\`\`bash
cd frontend
npm run build
\`\`\`

3. Upload to S3:
\`\`\`bash
aws s3 sync out/ s3://dhl-flying-frontend-prod --delete
\`\`\`

4. Invalidate CloudFront cache:
\`\`\`bash
aws cloudfront create-invalidation \
  --distribution-id E1234567890ABC \
  --paths "/*"
\`\`\`

---

## Cost Estimates

### AWS S3 + CloudFront
- S3 Storage: ~$0.023/GB/month (first 50TB)
- S3 Requests: ~$0.0004 per 1000 GET requests
- CloudFront: $0.085/GB for first 10TB (data transfer out)
- Estimated: $1-5/month for low-traffic site

### Vercel
- Free tier: 100GB bandwidth, 100 serverless function executions
- Pro tier: $20/month (1TB bandwidth, unlimited functions)

### Firebase
- Spark (free): 1GB storage, 50K reads/day, 20K writes/day
- Blaze (pay-as-go): $0.06/100K reads, $0.18/100K writes

---

## Security Checklist

- [ ] Firebase private key stored securely in Vercel env vars
- [ ] Discord client secret never committed to Git
- [ ] S3 bucket only allows public read, not write
- [ ] Firestore security rules published and tested
- [ ] CloudFront uses HTTPS only
- [ ] CORS configured with specific origins, not wildcard
- [ ] Rate limiting considered for API endpoints
- [ ] User input validation on backend

---

## Optional: Custom Domain

### Add Custom Domain to CloudFront

1. Register domain or use existing
2. Request SSL certificate in AWS Certificate Manager (us-east-1 region)
3. Add domain to CloudFront distribution alternate domain names (CNAMEs)
4. Update DNS to point to CloudFront distribution
5. Update `FRONTEND_URL` in backend environment variables

### Add Custom Domain to Vercel

1. Go to Vercel project → Settings → Domains
2. Add your custom domain (e.g., `api.yourdomain.com`)
3. Update DNS records as instructed
4. Update Discord OAuth redirect URI to new domain
5. Update `DISCORD_REDIRECT_URI` in environment variables

---

## Support

For issues:
1. Check Vercel deployment logs
2. Check browser console for frontend errors
3. Check Firestore rules tab for permission denials
4. Review this troubleshooting guide

For additional help, refer to:
- [Vercel Documentation](https://vercel.com/docs)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Discord OAuth Documentation](https://discord.com/developers/docs/topics/oauth2)
