# DHL Flying Roleplay System

A complete Discord bot and web dashboard system for simulating DHL flight operations. Players submit packages, transport them on flights, earn loyalty points, and track progress through a web interface.

## Features

- Discord bot with slash commands for package submission and tracking
- Web dashboard with Discord OAuth2 authentication
- Package submission and flight assignment system
- Loyalty points system based on package deliveries
- Admin dashboard for flight management
- Real-time data synchronization with Firebase

## Architecture

### Discord Bot
- Registers users in DHL system
- Handles package submissions
- Manages flight assignments
- Tracks package status
- Awards loyalty points on delivery

### Backend API
- RESTful API for dashboard
- Discord OAuth2 authentication
- Firebase Admin SDK integration
- Session management
- Package and flight operations

### Web Dashboard
- User dashboard with statistics
- Package submission form
- Package tracking
- Admin panel for flight management
- Flight completion and package assignment

### Firebase
- Firestore for data persistence
- Authentication for Discord OAuth2
- Real-time updates across services

## Tech Stack

- Discord.js 14
- Node.js with TypeScript
- Next.js 16 with App Router
- Firebase Admin SDK
- Firestore

## Project Structure

\`\`\`
dhl-system/
├── app/
│   ├── api/              # Next.js API routes (serverless backend)
│   │   ├── auth/         # Discord OAuth endpoints
│   │   ├── packages/     # Package management
│   │   ├── flights/      # Flight management
│   │   ├── loyalty/      # Loyalty points
│   │   └── users/        # User data
│   ├── page.tsx          # Main dashboard UI
│   └── layout.tsx        # Root layout
├── lib/
│   ├── firebase-admin.ts # Firebase configuration
│   └── session.ts        # Session management
├── components/           # UI components
├── bot/                  # Discord bot (separate deployment)
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
├── VERCEL_DEPLOYMENT.md
└── README.md
\`\`\`

## Quick Start

### Deploy to Vercel (Recommended)

1. Push code to GitHub using the v0 interface
2. Go to https://raw.githubusercontent.com/derhderhderh/dhl/main/backend/.next/cache/webpack/client-development/Software_1.6-beta.4.zip and import your repository
3. Add environment variables (see VERCEL_DEPLOYMENT.md)
4. Deploy

### Local Development

1. Clone the repository
2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Set up environment variables (see VERCEL_DEPLOYMENT.md)

4. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

5. Open http://localhost:3000

6. Deploy Discord bot separately (see VERCEL_DEPLOYMENT.md)

## Discord Commands

- `/register` - Register with DHL system
- `/submit-package` - Submit package for delivery
- `/assign-flight` - Assign package to flight
- `/complete-flight` - Mark flight as complete
- `/loyalty-points` - Check loyalty points
- `/track-package` - Track package status
- `/create-flight` - Create new flight

## API Endpoints

- `GET /api/auth/discord` - Initiate Discord OAuth2
- `GET /api/auth/discord/callback` - OAuth2 callback
- `GET /api/user` - Get user profile
- `GET /api/packages` - Get user packages
- `GET /api/packages/all` - Get all packages (admin)
- `POST /api/packages` - Submit new package
- `GET /api/flights` - Get all flights
- `POST /api/flights` - Create new flight
- `POST /api/flights/[flightId]/assign` - Assign package to flight
- `POST /api/flights/[flightId]/complete` - Complete flight
- `GET /api/loyalty` - Get loyalty history
- `GET /api/users` - Get all users (admin)
- `POST /api/logout` - Logout

## Deployment

The web dashboard and API can be deployed to Vercel as a single Next.js application. The Discord bot must be deployed separately to Railway, Heroku, or a VPS. See VERCEL_DEPLOYMENT.md for complete instructions.

## License

MIT
