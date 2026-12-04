# Sparshova: deploy guide

Sparshova is a website that uses a phone's camera to read text aloud, describe surroundings, translate text, and warn about hazards ahead. This folder is ready to put online for free.

## What is in this folder
- `index.html`: the website
- `netlify/functions/ask.js`: a small server function that holds your AI key and talks to Claude
- `netlify.toml`: settings for Netlify

Keep the folder structure exactly as it is.

## Step 1: Get an AI key
1. Go to console.anthropic.com and create an account.
2. Add a small amount of credit under billing. Set a monthly spending limit so costs can never surprise you.
3. Open API Keys, create a key, and copy it somewhere safe. Never put it in index.html or share it.

## Step 2: Put the files on GitHub
1. Create a free account at github.com and make a new repository called sparshova.
2. Use Add file > Upload files and drag in the CONTENTS of this folder (index.html, netlify.toml and the netlify folder). Check that `netlify/functions/ask.js` shows up with its folders.
3. Commit the upload.

## Step 3: Publish on Netlify
1. Create a free account at netlify.com (signing in with GitHub is easiest).
2. Choose Add new site > Import an existing project, pick GitHub, and select your sparshova repository.
3. Leave the build command empty and keep the publish directory as `.`
4. Before deploying, open Site configuration > Environment variables and add:
   - `ANTHROPIC_API_KEY` = your key
   - `SITE_CODE` = any word or number you choose (optional, but recommended; see below)
5. Deploy. If you add variables after the first deploy, trigger a new deploy.
6. Netlify gives you a link ending in netlify.app. Open it on your phone.

## Step 4: Test on a phone
1. Allow camera access when asked.
2. Try Read, Describe, Translate and Walk with a printed page and a room.
3. If a language has no voice, add one in the phone's Text-to-speech settings.
4. If you set SITE_CODE, the page asks for it the first time. Enter the same word and it is remembered.

## Things to know
- **Cost:** every photo uses a little credit. Walk mode sends a photo every few seconds, so use it sparingly.
- **Access code:** without SITE_CODE, anyone with the link can use up your credit. Share the code only with people you trust, and keep your spending limit low.
- **Privacy:** photos are sent to Claude to be analysed. Tell users this, and do not photograph private documents you do not want shared.
- **Safety:** Sparshova estimates and cannot measure distance. It supports a white cane or guide and does not replace them. It has not yet been tested with blind users.
- **Camera:** it needs a secure link (https), which Netlify provides.
