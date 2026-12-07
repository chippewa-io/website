# chippewa.io

Website for Chippewa LLC — Apple device management consulting.

## How it works
- Plain static HTML: no build step, no framework.
- `index.html` is the whole site; `404.html` is the not-found page.
- Hosted on Netlify, deployed automatically from the `main` branch of this repository.
- `netlify.toml` sets security headers and redirects www.chippewa.io to chippewa.io.

## Making a change
1. Edit the files and commit to `main`.
2. Netlify deploys within a minute. Check https://chippewa.io.
3. To undo, open Netlify > Deploys and publish an earlier deploy.

## DNS (GoDaddy)
- `A` record, host `@` → `75.2.60.5` (Netlify load balancer)
- `CNAME` record, host `www` → the site's `.netlify.app` address
- Do not change nameservers, MX or TXT records: they keep tyler@chippewa.io email working.

## Booking
Intro calls: https://calendly.com/chippewa/intro-call

