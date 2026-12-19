# Deploying the QResto website

The site is static files in `public/` plus one contact form endpoint, `POST /submit-inquiry`,
which saves to the `inquiry` table in the QResto MySQL database (Aiven or any MySQL).
The full database structure is `backend/db/schema.sql` in the Qresto_Production repo.

## Settings

Copy `.env.example` to `.env` in the repo root on a VM, or add the same names in Vercel:
`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and for Aiven either
`DB_SSL_CA_PATH` (VM) or `DB_SSL_CA` (Vercel: the certificate text or its base64).
Never commit real values.

## Linux VM (Oracle Cloud)

Same VM and steps as the app (see the app's DEPLOY.md for Node, PM2, Nginx, ports 80/443).

```bash
git clone https://github.com/kishansah002/QResto-Website.git /var/www/qresto-website
nano /var/www/qresto-website/.env
bash /var/www/qresto-website/deploy/scripts/deploy-vm.sh
sudo cp /var/www/qresto-website/deploy/nginx/qresto-website.conf /etc/nginx/sites-available/qresto-website
sudo ln -s /etc/nginx/sites-available/qresto-website /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d qresto.in -d www.qresto.in
```

Point `qresto.in` and `www.qresto.in` at the VM first.
For deploys on merge, register the VM's GitHub runner for this repo too (label `qresto-vm`)
and set the repository variable `DEPLOY_VM` to `true`.

## Vercel (optional test)

Import the repo with the Root Directory left as the repo root. `vercel.json` serves
`public/` (with `/privacy` style addresses and the 404 page) and sends `/submit-inquiry`
to `api/submit-inquiry.js`. Add the database settings above and deploy.
The per-IP limit of 5 inquiries per 15 minutes is counted per Vercel instance there.
