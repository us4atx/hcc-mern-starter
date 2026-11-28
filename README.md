# HCC MERN starter

MongoDB + Express + React (Vite) + Node in one container. The HCC **DevSite Manager** (Projects › Project Explorer ›
Development › Create Dev MERN Site) deploys this repo to `https://<name>.mern.hillcountrycoders.com` on us4-hostm
(Coolify), with its own MongoDB and these settings:

| Setting | What |
|---|---|
| `MONGODB_URI` | the site's own MongoDB (Coolify) |
| `ADMIN_USER`, `ADMIN_PASSWORD` | the starter's sign-in (shown in Development › Show details) |
| `SESSION_SECRET`, `SITE_NAME` | made by the DevSite Manager |

Work on it locally: `npm install && npm run build && MONGODB_URI=mongodb://localhost/app ADMIN_PASSWORD=x npm start`
(or `npm run dev` + `npm run dev:client` for live reload on port 5173). Push to the branch and Coolify redeploys.
