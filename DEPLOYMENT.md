# Deployment

## Target setup
| Part | Host | Root directory | Build command | Start / publish |
|---|---|---|---|---|
| API (`api/`) | Render (Web Service, free tier) | `api` | `npm install && npm run build` | `npm start` |
| Client (`client/`) | Netlify | `client` | `npm install && npm run build` | publish directory `dist` |

## Environment variables
| Service | Variable | Value |
|---|---|---|
| API | `CORS_ORIGIN` | the deployed client URL, for example `https://surpluslink.netlify.app` |
| API | `PORT` | leave unset (Render provides it) |
| Client | `VITE_API_URL` | the deployed API URL, for example `https://surpluslink-api.onrender.com` |

Set `VITE_API_URL` before building the client, because Vite embeds it at build time.

## Steps

### 1. Push the code to GitHub
1. Create a repository and push the `surpluslink/` folder.
2. Commit in small steps with clear messages.

### 2. Deploy the API on Render
1. New → Web Service → connect the repository.
2. Root directory: `api`. Runtime: Node.
3. Build command: `npm install && npm run build`. Start command: `npm start`.
4. Add the `CORS_ORIGIN` variable (after the client URL exists, or set it temporarily to `*`).
5. Deploy. Check `https://<api-url>/listings` returns `[]` or a list of listings.

### 3. Deploy the client on Netlify
1. New site from Git → select the repository.
2. Base directory: `client`. Build command: `npm run build`. Publish directory: `client/dist`.
3. Add the `VITE_API_URL` variable, then trigger a deploy.
4. Open the site and check that listings load and that you can post and reserve.

### 4. Connect the two
1. If you set `CORS_ORIGIN` to `*` in step 2, change it to the Netlify URL and redeploy the API.

## Verification checklist
- [ ] API responds at `/listings` and `/impact`
- [ ] Client loads with no console errors
- [ ] Posting a listing works from the live client
- [ ] Reserving a listing works and a second reservation is refused
- [ ] Impact dashboard updates after a pickup is collected
- [ ] Layout checked on a phone-sized screen

## Issues encountered and resolved
_Record each issue here as it happens, with the symptom, cause and fix._

| Date | Issue | Cause | Resolution |
|---|---|---|---|
| _pending_ | _none recorded yet_ | | |

## Current status
**Not yet deployed.** The code is ready to deploy but the live URLs are not created yet. This needs the account owner to connect Render and Netlify. See the README for the live links once they exist.
