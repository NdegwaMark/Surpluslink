# Deployment

## Target setup
| Part | Host | Root directory | Build command | Start / publish |
|---|---|---|---|---|
| API (`api/`) | Render (Web Service, free tier) | `api` | `npm install && npm run build` | `npm start` |
| Client (`client/`) | Netlify | `client` | `npm install && npm run build` | publish directory `dist` |

## Environment variables
| Service | Variable | Value |
|---|---|---|
| API | `CORS_ORIGIN` | surpluslink-urkg.d3rk.netlify.app/ |
| API | `PORT` |  |
| Client | `VITE_API_URL` | https://surpluslink-byex.onrender.com` |

