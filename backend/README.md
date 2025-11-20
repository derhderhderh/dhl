# DHL Backend API

Backend API service for the DHL Flying System built with Next.js API routes.

## Environment Variables

Required environment variables:

- `DISCORD_CLIENT_ID` - Discord OAuth application client ID
- `DISCORD_CLIENT_SECRET` - Discord OAuth application client secret
- `DISCORD_REDIRECT_URI` - Discord OAuth redirect URI (e.g., https://api.yourdomain.com/api/auth/discord/callback)
- `FRONTEND_URL` - Frontend URL for redirects (e.g., https://yourdomain.com)
- `FIREBASE_PROJECT_ID` - Firebase project ID
- `FIREBASE_CLIENT_EMAIL` - Firebase service account email
- `FIREBASE_PRIVATE_KEY` - Firebase service account private key

## Local Development

Install dependencies:
\`\`\`bash
npm install
\`\`\`

Run the development server:
\`\`\`bash
npm run dev
\`\`\`

API will be available at http://localhost:3001

## Deployment to Vercel

1. Push this backend folder to a GitHub repository
2. Import the repository in Vercel
3. Set the root directory to the backend folder
4. Add all environment variables in Vercel project settings
5. Deploy

## API Endpoints

- `GET /api/auth/discord` - Initiates Discord OAuth flow
- `GET /api/auth/discord/callback` - Discord OAuth callback
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user data
- `GET /api/packages` - Get user packages
- `POST /api/packages` - Submit new package
- `GET /api/packages/all` - Get all packages (admin)
- `GET /api/flights` - Get all flights
- `POST /api/flights` - Create new flight (admin)
- `POST /api/flights/[flightId]/assign` - Assign package to flight
- `POST /api/flights/[flightId]/complete` - Complete flight
- `GET /api/loyalty` - Get user loyalty points
- `GET /api/users` - Get all users (admin)
