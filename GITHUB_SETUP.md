# 🚀 How to Push to GitHub

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Repository name: `zombie-tower-defense`
4. Description: "A tower defense game built with HTML5 Canvas and JavaScript"
5. Make it **Public** (so you can showcase it on your resume!)
6. **Don't** check "Initialize with README" (we already have one)
7. Click **"Create repository"**

## Step 2: Push Your Code

### Option A: Using the Script (Easiest)

```bash
cd "/Users/walterrasic/Coding Folder/zombie-tower-defense"
./push-to-github.sh
```

Follow the prompts to enter your repository URL.

### Option B: Manual Commands

```bash
cd "/Users/walterrasic/Coding Folder/zombie-tower-defense"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/zombie-tower-defense.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 3: Enable GitHub Pages (Optional)

To host your game online for free:

1. Go to your repository on GitHub
2. Click **Settings** → **Pages**
3. Under "Source", select **"main"** branch
4. Click **Save**
5. Your game will be live at: `https://YOUR_USERNAME.github.io/zombie-tower-defense/`

## Step 4: Add to Your Resume! 🎯

Once it's on GitHub, you can add it to your resume:

**Example:**
```
Zombie Tower Defense Game
GitHub: github.com/yourusername/zombie-tower-defense
Live Demo: yourusername.github.io/zombie-tower-defense

• Built a full-featured tower defense game using HTML5 Canvas and JavaScript
• Implemented game mechanics including wave system, resource management, and real-time combat
• Created 3 tower types and 3 zombie variants with unique stats and behaviors
• Designed responsive UI with mobile support and game controls
• Used object-oriented programming principles for clean, maintainable code
```

## Troubleshooting

**If you get authentication errors:**
- Make sure you're logged into GitHub
- You may need to use a Personal Access Token instead of password
- Or use GitHub CLI: `gh auth login`

**If remote already exists:**
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/zombie-tower-defense.git
```

---

**Need help?** Check the game's README.md for more details!

