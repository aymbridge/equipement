# 🚀 How to Run Siteflow Equipements

## ✅ Current Status: **ALREADY RUNNING!**

Both servers are currently active and ready to use!

## 🌐 Access the Application

Simply open your browser and go to:

**👉 http://localhost:5175**

Or try: http://127.0.0.1:5175

## 🔐 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** (recommended) | admin@example.com | admin123 |
| Manager | manager@example.com | manager123 |
| Technician | tech@example.com | tech123 |
| Viewer | viewer@example.com | viewer123 |

## 📊 Server Information

- **Frontend**: http://localhost:5175 ✅ RUNNING
- **Backend API**: http://localhost:8001 ✅ RUNNING
- **API Documentation**: http://localhost:8001/api/v1/docs

---

## 🔧 If Servers Are Not Running

### Check Server Status
```bash
ps aux | grep -E "(uvicorn|vite)" | grep -v grep
```

### Start Backend (Terminal 1)
```bash
cd /home/aym/equipement/backend
source venv/bin/activate
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

### Start Frontend (Terminal 2)
```bash
cd /home/aym/equipement/frontend
npm run dev
```

---

## 🛑 Stop the Servers

If you need to stop the servers:

```bash
# Stop both
pkill -f "uvicorn main:app"
pkill -f "vite"
```

---

## 📝 Quick Commands Reference

### Check What's Running
```bash
# Check backend
curl http://localhost:8001/health

# Check frontend
curl http://localhost:5175

# See running processes
ps aux | grep -E "(uvicorn|vite)" | grep -v grep
```

### Restart Servers
```bash
# Restart backend
pkill -f "uvicorn" && cd /home/aym/equipement/backend && source venv/bin/activate && uvicorn main:app --reload --port 8001 &

# Restart frontend
pkill -f "vite" && cd /home/aym/equipement/frontend && npm run dev &
```

---

## 🎯 What You Can Do

### As Administrator (admin@example.com)
1. ⚙️ **Settings** - Customize status colors/labels
2. 👥 **Users** - Manage user accounts
3. 📦 **Equipment** - Full management
4. 📄 **Documents** - Upload and preview
5. 📊 **Dashboard** - View statistics

### Key Features
- **Equipment Management** with colored status badges
- **Document Upload** and preview (PDF/images)
- **Status Customization** (Settings page)
- **User Management** (admin only)
- **Dashboard** with statistics

---

## ✅ Everything You Need to Know

**Current Status**: ✅ Servers are RUNNING  
**Access URL**: http://localhost:5175  
**Login**: admin@example.com / admin123  
**Action**: Just open your browser!  

**No setup needed - it's ready to use right now!** 🎉

---

## 📞 Troubleshooting

### "Cannot connect" or page not loading?

1. **Check servers are running**:
```bash
ps aux | grep -E "(uvicorn|vite)" | grep -v grep
```

2. **If nothing shows**, start them:
```bash
# Terminal 1 - Backend
cd /home/aym/equipement/backend && source venv/bin/activate && uvicorn main:app --reload --port 8001

# Terminal 2 - Frontend  
cd /home/aym/equipement/frontend && npm run dev
```

3. **If still issues**, check:
```bash
# Backend logs
curl http://localhost:8001/health

# Frontend
curl http://localhost:5175
```

### "Login not working"?
- Hard refresh browser: `Ctrl + Shift + R`
- Check backend is running: `curl http://localhost:8001/health`
- Verify credentials: admin@example.com / admin123

---

**Need more help?** Check these files:
- `SUCCESS_RUNNING.md` - Detailed running guide
- `TROUBLESHOOTING.md` - Common issues
- `SETUP_GUIDE.md` - Full setup instructions

