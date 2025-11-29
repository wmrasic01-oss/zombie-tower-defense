#!/bin/bash

echo "🚀 Pushing Zombie Tower Defense to GitHub"
echo ""

# Check if remote exists
if git remote get-url origin &>/dev/null; then
    echo "✅ Remote exists, pushing..."
    git push -u origin main
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Successfully pushed to GitHub!"
        git remote get-url origin
        exit 0
    fi
fi

echo "📝 Setting up GitHub repository..."
echo ""
echo "Step 1: Create repository on GitHub"
echo "1. Go to https://github.com/new"
echo "2. Repository name: zombie-tower-defense"
echo "3. Description: A fully-featured tower defense game with boss zombies, power-ups, and upgrades"
echo "4. Make it PUBLIC"
echo "5. DON'T initialize with README"
echo "6. Click 'Create repository'"
echo ""
read -p "Press Enter after creating the repository..."

echo ""
read -p "Enter your GitHub username: " username

if [ -z "$username" ]; then
    echo "❌ Username required"
    exit 1
fi

echo ""
echo "Adding remote and pushing..."
git remote add origin "https://github.com/$username/zombie-tower-defense.git" 2>/dev/null || git remote set-url origin "https://github.com/$username/zombie-tower-defense.git"

git branch -M main
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo ""
    echo "Repository: https://github.com/$username/zombie-tower-defense"
    echo ""
    echo "To enable GitHub Pages:"
    echo "1. Go to Settings → Pages"
    echo "2. Select 'main' branch"
    echo "3. Your game will be at: https://$username.github.io/zombie-tower-defense/"
else
    echo ""
    echo "❌ Push failed. You may need to authenticate."
    echo "Try: gh auth login (if you have GitHub CLI)"
    echo "Or use a Personal Access Token"
fi
