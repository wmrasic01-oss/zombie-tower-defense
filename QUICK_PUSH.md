# 🚀 Quick Push to GitHub

## Step 1: Create Repository (30 seconds)

1. Go to: **https://github.com/new**
2. Repository name: `zombie-tower-defense`
3. Description: `A fully-featured tower defense game with boss zombies, power-ups, and upgrades`
4. Make it **PUBLIC** ✅
5. **DON'T** check "Initialize with README"
6. Click **"Create repository"**

## Step 2: Copy the Repository URL

After creating, GitHub will show you a URL like:
`https://github.com/YOUR_USERNAME/zombie-tower-defense.git`

Copy that URL!

## Step 3: Run These Commands

```bash
cd "/Users/walterrasic/Coding Folder/zombie-tower-defense"

# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/zombie-tower-defense.git

# Push to GitHub
git push -u origin main
```

**If you get authentication errors:**
- You may need a Personal Access Token instead of password
- Or install GitHub CLI: `brew install gh` then `gh auth login`

## Step 4: Enable GitHub Pages (Optional - Free Hosting!)

1. Go to your repository → **Settings** → **Pages**
2. Source: **main** branch
3. Click **Save**
4. Your game will be live at: `https://YOUR_USERNAME.github.io/zombie-tower-defense/`

---

**That's it! Your game is now on GitHub! 🎉**

