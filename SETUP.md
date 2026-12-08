# L3PTARA upgrade

Use Node 22.12+ or Node 24. The ZIP contains the frontend and backend source. Keep your existing MongoDB URI and JWT signing secret in the backend environment. Deploy the backend first so profile updates and hints are available when the frontend starts.

## Backend

From the project root, run these commands in PowerShell.

```powershell
cd backend
npm ci
npm start
```

For local use, create backend/.env before starting. Replace the placeholders with your existing values.

```dotenv
MONGO_URI=<existing MongoDB connection string>
JWT_SECRET=<existing signing secret>
PORT=5000
```

## Frontend

In a second PowerShell window at the project root, run

```powershell
npm ci
$env:VITE_API_URL="http://localhost:5000"
npm run dev
```

Open the URL printed by Vite. For production, set VITE_API_URL to your backend origin before building. The existing Render URL is the default. Use npm run build and deploy dist on Vercel.

## Sage

Signed-in users can request two hints per quest. Set one backend variable and restart the backend.

- For a hosted demo, set GEMINI_API_KEY using a Google AI Studio free-tier project with billing disabled. The server uses Gemini 3.1 Flash-Lite. Feedback requests also send the approach or code you submit. Personal feedback is never cached.
- For local use, run Ollama on the backend machine, pull a model such as qwen2.5:1.5b and set OLLAMA_MODEL=qwen2.5:1.5b. The Gemini key takes priority if both are present.
- Guests and users without a responding provider receive built-in study hints. Successful AI responses are cached per quest and hint step until the server restarts.

## Existing progress

Sign in with the same registered login ID and password. On the original browser and site origin, open the avatar menu and choose Import previous local solves if offered. Check the account first on shared computers. XP and achievements are calculated from unique completed quests. Historical local counters can differ from the recalculated total. Guest progress stays browser-local until imported. Account updates retry on reconnection or next login. Reload to pick up changes from another device.

To check deployment, solve one quest, reopen the profile in a second browser signed into the same account, and confirm the quest and XP appear once. Check the hint label to distinguish AI Sage from a built-in study hint.

## Exploring the new map

Choose Explore as guest and Enter the Realms for a local preview. Hover or tab to a realm to reveal its name. On touchscreens, tap an island or use List view. Background animation pauses when a panel is open or reduced motion is enabled.

Each realm has 12 core quests including a boss and 8 optional challenges. Completing the core path lights its beacon and earns its crest. Find the mixed challenge in your profile after earning all four crests. New completions record dates. Older solves may have no date.

Open the avatar menu and Edit profile to crop a photo. Save photo stores a 256-pixel JPEG. Signed-in accounts need the updated backend for photo sync and Sage feedback.

## Ask Sage and sync

Deploy the updated backend with its routes, retrieve.mjs and quests.json before deploying the new frontend. Keep MONGO_URI and JWT_SECRET in the backend environment and set GEMINI_API_KEY there for hosted AI. Restart the backend after changing these values. For local development use the VITE_API_URL command above. A frontend using an older Render deployment can show a pending sync message when PATCH /api/user/profile is missing. Once the updated backend is running, press Retry on the map.

Ask Sage opens at the lower left. Guests get local study notes, authored hints and quest recommendations. Signed-in users can ask natural-language questions. The server ranks quests by topic, pattern, difficulty and current realm, excludes completed suggestions, and supplies a short lesson and up to three matches to the AI provider. The provider receives the question, current realm, solved count and retrieved context. Cards open the selected quest directly. During provider downtime the study guide still works.
