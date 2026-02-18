# Windows VPS Migration Guide

## Prerequisites
- Windows VPS with Administrator access
- Domain name configured on GoDaddy
- Access to your MongoDB database (same connection string)

---

## Step 1: Get Your Windows VPS IP Address

1. Open **Command Prompt** or **PowerShell** as Administrator
2. Run: `ipconfig`
3. Note the **IPv4 Address** (e.g., `192.168.1.100`)
4. **For external access**, check your VPS provider's control panel for the **public IP address**

---

## Step 2: Install Required Software on Windows VPS

### Install Node.js
1. Download Node.js 18.x LTS from [nodejs.org](https://nodejs.org/)
2. Run installer → Select "Add to PATH" → Install
3. Verify: Open PowerShell → `node --version` (should show v18.x.x)

### Install Git (if not installed)
1. Download from [git-scm.com](https://git-scm.com/download/win)
2. Install with default settings

### Install PM2 for Windows (Process Manager)
```powershell
npm install -g pm2
npm install -g pm2-windows-startup
pm2-startup install
```

---

## Step 3: Configure Windows Firewall

1. Open **Windows Defender Firewall** → **Advanced Settings**
2. Click **Inbound Rules** → **New Rule**
3. Select **Port** → Next
4. Select **TCP** → Enter port `80`
5. Select **Allow the connection** → Next
6. Check all profiles → Name it "Next.js App Port 80" → Finish

---

## Step 4: Deploy Your Application

### Option A: Clone from Git Repository
```powershell
cd C:\
git clone <your-repo-url> xpromo
cd xpromo
```

### Option B: Upload Files via RDP/FTP
1. Connect via Remote Desktop
2. Copy project files to `C:\xpromo\`
3. Open PowerShell in project directory

### Install Dependencies & Build
```powershell
cd C:\xpromo
npm install
npm run build
```

---

## Step 5: Configure Environment Variables

1. Create `.env.local` file in project root:
```env
NODE_ENV=production
PORT=80
HOSTNAME=0.0.0.0
MONGODB_URI=<your-mongodb-connection-string>
NEXTAUTH_URL=http://xpromo.com.au
NEXTAUTH_SECRET=<your-secret>
# ... add all other required env variables
```

2. Copy all environment variables from your Linux VPS `.env` file
3. **Important**: Set `PORT=80` to bind directly to port 80 (no need for reverse proxy)

---

## Step 6: Start Application with PM2 (As Administrator)

**⚠️ IMPORTANT: Port 80 requires Administrator privileges on Windows**

1. **Right-click PowerShell** → **Run as Administrator**

2. Navigate to project and start:
```powershell
cd C:\xpromo
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

**Verify it's running:**
```powershell
pm2 list
pm2 logs
```

**Access your app:**
- Local: `http://localhost` (port 80, no need to specify port)
- Network: `http://<YOUR_VPS_IP>` (port 80)
- Domain: `http://xpromo.com.au` (after DNS propagates)

---

## Step 7: Configure Domain on GoDaddy

### Get Your Public IP Address
1. From VPS provider dashboard, or
2. Visit [whatismyip.com](https://whatismyip.com) from your VPS

### Update DNS Records on GoDaddy
1. Log in to GoDaddy → **My Products** → **DNS**
2. Find your domain → **DNS Management**

3. **Update A Record:**
   - Type: **A**
   - Name: `@` (or leave blank for root domain)
   - Value: `<YOUR_WINDOWS_VPS_PUBLIC_IP>`
   - TTL: `600` (10 minutes)
   - Save

4. **Update www Subdomain (if needed):**
   - Type: **A**
   - Name: `www`
   - Value: `<YOUR_WINDOWS_VPS_PUBLIC_IP>`
   - TTL: `600`
   - Save

5. **Wait for DNS propagation** (5 minutes to 48 hours, usually 15-30 minutes)

---

## Step 8: Configure Reverse Proxy (NOT NEEDED - App runs on port 80 directly)

**Skip this step** - Your app is configured to run directly on port 80, so no reverse proxy is needed.

If you want to use a reverse proxy anyway (for SSL termination, load balancing, etc.), see below:

### Install IIS (Internet Information Services)
1. **Control Panel** → **Programs** → **Turn Windows features on/off**
2. Check **Internet Information Services** → Install

### Install URL Rewrite Module
1. Download from [iis.net](https://www.iis.net/downloads/microsoft/url-rewrite)
2. Install the module

### Configure IIS Reverse Proxy
1. Open **IIS Manager**
2. Add new site → Name: `xpromo` → Physical path: `C:\xpromo\public` (or create empty folder)
3. Bindings: Port `80` (HTTP) and `443` (HTTPS if you have SSL)
4. In site → **URL Rewrite** → **Add Rule** → **Reverse Proxy**
5. Inbound rule: `(.*)` → Rewrite URL: `http://localhost:3000/{R:1}`
6. Save

**This allows your app to run on port 80/443 instead of 3000**

---

## Step 9: SSL Certificate (HTTPS) - Optional

### Option A: Let's Encrypt with Certify The Web
1. Install [Certify The Web](https://certifytheweb.com/)
2. Configure your domain → Auto-renewal enabled

### Option B: Cloudflare (Free SSL)
1. Add domain to Cloudflare
2. Update nameservers on GoDaddy
3. Enable SSL/TLS in Cloudflare dashboard

---

## Step 10: Verify Everything Works

1. **Check app is running:**
   ```powershell
   pm2 status
   ```

2. **Test locally:**
   - Open browser on VPS: `http://localhost` (port 80)

3. **Test from external:**
   - Visit: `http://xpromo.com.au` or `http://<YOUR_VPS_IP>` (port 80)

4. **Check DNS propagation:**
   - Visit [dnschecker.org](https://dnschecker.org)
   - Enter your domain → Check A record points to your IP

---

## Maintenance Commands

```powershell
# View logs
pm2 logs xpromo-client

# Restart app
pm2 restart xpromo-client

# Stop app
pm2 stop xpromo-client

# Update app (after git pull)
npm install
npm run build
pm2 restart xpromo-client
```

---

## Troubleshooting

**App not accessible:**
- **Make sure PowerShell is running as Administrator** (required for port 80)
- Check Windows Firewall allows port 80
- Verify PM2 is running: `pm2 list`
- Check logs: `pm2 logs`
- Verify PORT=80 in `.env.local`

**"EACCES: permission denied" error:**
- Port 80 requires admin rights - restart PowerShell as Administrator
- Or check if another service (IIS, Apache) is using port 80: `netstat -ano | findstr :80`

**DNS not resolving:**
- Wait 15-30 minutes for propagation
- Verify A record on GoDaddy points to correct IP
- Clear DNS cache: `ipconfig /flushdns`

**Port already in use:**
- Find what's using port 80: `netstat -ano | findstr :80`
- Stop IIS if running: `iisreset /stop` (or disable IIS service)

---

## Summary Checklist

- [ ] Installed Node.js 18.x
- [ ] Installed PM2 globally
- [ ] Configured Windows Firewall (port 80)
- [ ] Running PowerShell as Administrator (required for port 80)
- [ ] Deployed application files
- [ ] Created `.env.local` with all variables
- [ ] Built application (`npm run build`)
- [ ] Started with PM2
- [ ] Got public IP address from VPS provider
- [ ] Updated GoDaddy A record with new IP
- [ ] Tested app accessibility
- [ ] Verified app accessible on port 80 (no reverse proxy needed)
- [ ] (Optional) Set up SSL certificate

