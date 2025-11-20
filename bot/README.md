# DHL Discord Bot

Discord bot for submitting packages and checking flight status.

## Setup

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Configure environment variables:**
   \`\`\`bash
   export DISCORD_BOT_TOKEN=your_bot_token
   export BACKEND_URL=https://your-backend.vercel.app
   \`\`\`

3. **Run bot:**
   \`\`\`bash
   npm start
   \`\`\`

## Commands

- `/submit-package <destination> <weight> <description>` - Submit a new package
- `/my-packages` - View your submitted packages
- `/my-stats` - View your loyalty points and statistics
- `/flights` - View available flights

## Deployment

### Railway.app (Recommended)

1. Push code to GitHub
2. Connect Railway to repository
3. Add environment variables
4. Deploy

### AWS EC2

1. SSH into EC2 instance
2. Install Node.js
3. Clone repository
4. Install dependencies
5. Configure environment variables
6. Run with PM2:
   \`\`\`bash
   npm install -g pm2
   pm2 start src/index.ts --name dhl-bot
   pm2 save
   pm2 startup
   \`\`\`

## Environment Variables

- `DISCORD_BOT_TOKEN` - Your Discord bot token
- `BACKEND_URL` - URL of your Vercel backend (e.g., https://dhl-flying.vercel.app)
