# SILA email signature maker

Live at **https://emailsignature.sila-tech.co.in** (Vercel project `sila-email-signature`). Pushes to `main` deploy to the live site automatically.

People pick their business vertical (SILA Group, SILA Properties, SILA Solutions, SILA Advisory or FFS), type their name, designation and 10-digit phone number, pick their office (Mumbai, Bangalore, or Other for no address), and download the signature as a JPG to add to Gmail. Only `@silagroup.co.in` Google accounts can open the site.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The signature maker. Draws the signature on a canvas at 2x and downloads it as a JPG. |
| `logos/` | Logos for the five business verticals. |
| `login.html` | Login page with the "Sign in with Google" button. |
| `api/auth.js` | Checks the Google sign-in with Google, allows only verified `@silagroup.co.in` accounts, and sets a signed session cookie (30 days). |
| `api/logout.js` | Signs the person out (`/api/logout`). |
| `middleware.js` | Runs on every request except `/login` and `/api/*`. Sends anyone without a valid session cookie to `/login`. |
| `vercel.json` | Clean URLs (`/login`) and no caching. |

## Settings

Environment variables on the Vercel project:

- `GOOGLE_CLIENT_ID`: OAuth client "SILA email signature maker" in the Google Cloud project **Sila-AI**. The same ID is also in `login.html`.
- `SESSION_SECRET`: signs the session cookie. It's kept only in Vercel. Changing it signs everyone out.

If the site moves to another domain, add that domain to the OAuth client's **Authorized JavaScript origins** in Google Cloud.
