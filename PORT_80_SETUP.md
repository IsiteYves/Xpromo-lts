# Binding App to Port 80 - Quick Guide

## What Changed

✅ **Updated files:**
- `server.js` - Default port changed from 3000 → 80
- `ecosystem.config.js` - Port reference updated to 80
- `package.json` - Start script now uses `server.js`

## Setup Steps

### 1. Environment Variable
In `.env.local`, set:
```env
PORT=80
HOSTNAME=0.0.0.0
```

### 2. Windows Firewall
Allow port 80:
- Windows Defender Firewall → Inbound Rules → New Rule
- Port → TCP → 80 → Allow

### 3. Run as Administrator ⚠️
**Port 80 requires Administrator privileges on Windows**

1. Right-click **PowerShell** → **Run as Administrator**
2. Navigate to project:
   ```powershell
   cd C:\xpromo
   ```
3. Start with PM2:
   ```powershell
   pm2 start ecosystem.config.js
   pm2 save
   ```

### 4. Verify
```powershell
pm2 list
pm2 logs
```

Access:
- `http://localhost` (no port needed)
- `http://xpromo.com.au` (after DNS update)

## Important Notes

- **Always run PM2 as Administrator** when using port 80
- If you get "EACCES: permission denied", restart PowerShell as Admin
- If port 80 is in use, stop IIS: `iisreset /stop`
- Check what's using port 80: `netstat -ano | findstr :80`

## GoDaddy DNS Configuration

1. Go to GoDaddy DNS Management
2. Update A record:
   - Name: `@` (or blank)
   - Value: `<YOUR_WINDOWS_VPS_PUBLIC_IP>`
   - TTL: 600
3. Update www A record (if needed):
   - Name: `www`
   - Value: `<YOUR_WINDOWS_VPS_PUBLIC_IP>`
4. Wait 15-30 minutes for DNS propagation

**That's it!** Once DNS propagates, `xpromo.com.au` will automatically connect to your app on port 80.

