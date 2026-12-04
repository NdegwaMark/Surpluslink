# Deployment

## Target setup
| Part | Host | Root directory | Build command | Start / publish |
|---|---|---|---|---|
| API (`api/`) | Render (Web Service, free tier) | `api` | `npm install && npm run build` | `npm start` |
| Client (`client/`) | Netlify | `client` | `npm install && npm run build` | publish directory `dist` |

## Environment variables
| Service | Variable | Value |
|---|---|---|
| API | `CORS_ORIGIN` |https://surpluslink-byex.onrender.com |
| API | `PORT` |  |
| Client | `VITE_API_URL` |VITE_API_URL=http://localhost:3000  |



