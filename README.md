<div align="center">

# L3PTARA

**Explore DSA beyond the list.**

Four floating islands · 48 core quests · 32 optional challenges

[**Play in your browser**](https://l3-ptara.vercel.app/) &nbsp; · &nbsp; [Screenshots](#screenshots) &nbsp; · &nbsp; [How Sage works](#how-sage-works) &nbsp; · &nbsp; [Run locally](#run-locally)

</div>

[![The interactive realm map with four floating islands under a starry sky](Screenshots/home.png)](https://l3-ptara.vercel.app/)

L3PTARA turns data structures and algorithms practice into a 3D exploration game. Pick an island, try a puzzle, then tackle a LeetCode problem. When you come back, your Explorer Journal shows what you’ve solved and where to go next.

**First visit?** Choose **Explore as guest** and hover over an island to reveal its name. Select **Arrays** and start with **Two Sum**. Prefer a simpler layout? Open **List view**.

## The four realms

Each island has 12 core quests and 8 optional challenges. The last core quest is the boss. Complete the core path to earn a crest, then collect all four crests to unlock the mixed challenge.

| Realm | Skills to practice | Boss quest |
| :--- | :--- | :--- |
| Arrays | Hash maps, sliding windows, prefix sums | [Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/) |
| Trees | Recursion, traversal, binary search trees | [Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/) |
| Graphs | BFS, DFS, connectivity, shortest paths | [Network Delay Time](https://leetcode.com/problems/network-delay-time/) |
| Dynamic Programming | State design, transitions, subset sums | [Partition Equal Subset Sum](https://leetcode.com/problems/partition-equal-subset-sum/) |

## Practice workflow

```mermaid
flowchart TD
    A[Enter the realms] --> B[Choose a realm on the map or in List view]
    B --> C[Pick a quest]
    C --> D{Need a hand?}
    D -->|Yes| E[Ask Sage for a hint or explanation]
    E --> F[Solve the problem on LeetCode]
    D -->|Ready| F
    F --> G[Return and mark the quest solved]
    G --> H[Earn XP and update the Explorer Journal]
    H --> I{All four crests earned?}
    I -->|Keep exploring| B
    I -->|Yes| J[Unlock the mixed challenge]
```

LeetCode runs your code. You record completion in L3PTARA with **I’ve solved it**. Easy quests award **25 XP**, Medium **50 XP**, and Hard **100 XP**. Every 100 XP raises your level.

## Screenshots

### Enter the realms

![Opening screen with the blurred island backdrop and Enter the Realms button](Screenshots/intro.png)

### Choose your next quest

![Realm panel showing the practice path and quest controls](Screenshots/quests.png)

### Ask Sage

![Sage showing a study guide for breadth-first search and related practice cards](Screenshots/sage.png)

### Explorer Journal

![Personal profile with an avatar, XP, achievements and progress across the four realms](Screenshots/journal.png)

Choose an avatar or upload a profile picture. Guest progress stays in the current browser. Sign in to sync your journal through MongoDB.

## How Sage works

Try asking **“What makes BFS useful for shortest paths?”** or **“Give me another hash map problem.”** Sage can explain a concept, offer a hint for the current quest, or recommend problems you haven’t solved.

Sage uses **retrieval-augmented generation (RAG)**. The [retriever](backend/retrieve.mjs) scores entries from the [quest catalog](backend/quests.json) using the question, topic, difficulty, and active realm. Recommendations exclude completed quests. A hint request focuses on the selected problem.

```mermaid
flowchart TD
    A[Question and quest context] --> B[Match lessons and rank relevant quests]
    C[(Quest catalog)] --> B
    B --> D{Signed in with AI configured?}
    D -->|Yes| E[Express sends retrieved context to Gemini or Ollama]
    D -->|No| F[Built-in study guide]
    E -->|Response| G[Personalized explanation]
    E -->|Provider unavailable| F
    F --> H[Show guidance and quest cards]
    G --> H
```

The [Sage API](backend/routes/sage.js) keeps provider credentials on the server. When Gemini is enabled, submitted questions and code shared for feedback can be sent to Google.

## Run locally

Use **Node.js 22.12+ or 24** and npm. These commands work in PowerShell.

### 1. Start the frontend

```powershell
git clone https://github.com/pratapaditya059-cell/L3PTARA.git
cd L3PTARA
npm ci
npm run dev
```

Open the URL printed by Vite and select **Explore as guest**. You can explore the map, practice puzzles, and use the study guide without setting up a database.

### 2. Enable accounts and cloud sync

In a second terminal, open the project root and run the following commands.

```powershell
cd backend
npm ci
```

Create `backend/.env` with your own values. Keep this file out of Git.

```dotenv
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<a long random signing secret>
PORT=5000
```

For generated responses, add either `GEMINI_API_KEY` or `OLLAMA_MODEL` to the same file. Ollama requires a running local server with the selected model installed. Gemini takes priority when both are configured.

```powershell
npm start
```

Once MongoDB connects, check [the local health endpoint](http://localhost:5000/api/health).

### 3. Connect the frontend to the local API

Stop Vite with Ctrl+C in the first terminal, then restart it with the local backend origin.

```powershell
$env:VITE_API_URL="http://localhost:5000"
npm run dev
```

Without this override, the frontend defaults to the hosted Render API. The client adds `/api` to requests automatically.

## Architecture and deployment

| Layer | Technology | Deployment |
| :--- | :--- | :--- |
| Interface | React, Vite, CSS | Vercel · build with `npm run build`, publish `dist` |
| 3D map | Three.js, React Three Fiber, Drei | [World and scenery](src/world/) bundled with the frontend |
| API | Node.js, Express, JWT | Render · root `backend`, install with `npm ci`, start with `npm start` |
| Accounts and progress | MongoDB, Mongoose | Connected through the backend |
| Sage | Catalog retrieval, Gemini or Ollama | [Server-side routes](backend/routes/sage.js) |

Set `VITE_API_URL` to the public backend origin in Vercel before building. Keep the database URI, JWT secret, and Gemini key exclusively in the backend environment.

[**Explore L3PTARA**](https://l3-ptara.vercel.app/) · [Back to top](#l3ptara)
