# DHL Frontend

Frontend dashboard for the DHL Flying System built with Next.js and configured for static export to S3+CloudFront.

## Environment Variables

Required environment variables for build:

- `NEXT_PUBLIC_API_URL` - Backend API URL (e.g., https://api.yourdomain.com)

## Local Development

Install dependencies:
\`\`\`bash
npm install
\`\`\`

Create `.env.local`:
\`\`\`
NEXT_PUBLIC_API_URL=http://localhost:3001
\`\`\`

Run the development server:
\`\`\`bash
npm run dev
\`\`\`

Frontend will be available at http://localhost:3000

## Build for Production

\`\`\`bash
npm run build
\`\`\`

This generates a static export in the `out` directory.

## Deployment to S3 + CloudFront

1. Build the static export:
\`\`\`bash
npm run build
\`\`\`

2. Upload the `out` directory to S3:
\`\`\`bash
aws s3 sync out/ s3://your-bucket-name --delete
\`\`\`

3. Invalidate CloudFront cache:
\`\`\`bash
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
\`\`\`

4. Configure CloudFront:
   - Set error page for 404 to redirect to index.html
   - Enable CORS if needed
   - Set proper cache policies

## Features

- User dashboard with package submission and tracking
- Admin dashboard for flight management
- Discord OAuth authentication
- Loyalty points system
- Real-time package status updates
