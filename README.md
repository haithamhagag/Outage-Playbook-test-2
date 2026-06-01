# 🔧 Outage Playbook — Deployment Guide

This is the **Power Plant Planned Outage Interactive Playbook** — a React web app.

Follow the steps below **in order** to get it live on the internet. No coding experience needed.

---

## 📋 What you need (all free)

- A **GitHub** account → https://github.com/signup
- A **Vercel** account → https://vercel.com/signup (sign up using your GitHub account — easiest option)

---

## 🚀 Step 1 — Upload this folder to GitHub

1. Go to **https://github.com** and log in.
2. Click the **green "New"** button (top-left) to create a new repository.
3. Name it `outage-playbook` and click **"Create repository"**.
4. On the next page, click the link that says **"uploading an existing file"**.
5. **Drag and drop** the entire contents of this `outage-playbook` folder into the upload area.
   - Make sure you upload **all files and folders**: `src/`, `public/`, `package.json`, `vercel.json`, `.gitignore`
6. Scroll down and click **"Commit changes"**.

✅ Your code is now on GitHub.

---

## 🌐 Step 2 — Deploy to Vercel

1. Go to **https://vercel.com** and log in (use "Continue with GitHub").
2. Click **"Add New… → Project"**.
3. Under "Import Git Repository", find **`outage-playbook`** and click **"Import"**.
4. Vercel will auto-detect it as a React app. You don't need to change any settings.
5. Click the big **"Deploy"** button.
6. Wait about 1–2 minutes. ✅ Done!

Vercel will give you a live URL like:
```
https://outage-playbook-yourname.vercel.app
```

---

## 🔁 Making updates later

Whenever you want to update the content:
1. Edit the file(s) in GitHub directly (click a file → pencil icon ✏️).
2. Click **"Commit changes"**.
3. Vercel will **automatically** redeploy — no extra steps needed.

---

## ❓ Troubleshooting

| Problem | Fix |
|---|---|
| Page is blank after deploy | Check that `public/index.html` and `src/index.js` are both uploaded |
| Icons not showing | The app loads icons from the internet — make sure the site has internet access |
| Build failed on Vercel | Re-upload the files making sure `package.json` is in the root folder (not inside a subfolder) |

---

## 📁 File Structure (for reference)

```
outage-playbook/
├── public/
│   └── index.html        ← The webpage shell
├── src/
│   ├── index.js          ← App entry point
│   └── App.jsx           ← Your entire playbook app
├── package.json          ← Project config
├── vercel.json           ← Vercel routing config
└── .gitignore            ← Files to ignore in Git
```
