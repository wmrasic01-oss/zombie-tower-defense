#!/bin/bash

echo "🚀 Setting up GitHub for Zombie Tower Defense"
echo ""

# Check if GitHub CLI is installed
if command -v gh &> /dev/null; then
    echo "✅ GitHub CLI found!"
    echo ""
    echo "Creating GitHub repository..."
    gh repo create zombie-tower-defense --public --source=. --remote=origin --push
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Successfully created and pushed to GitHub!"
        echo "Your game is now live at:"
        gh repo view --web
        exit 0
    fi
fi

# Manual setup
echo "📝 Manual GitHub Setup:"
echo ""
echo "1. Go to https://github.com/new"
echo "2. Repository name: zombie-tower-defense"
echo "3. Description: A tower defense game built with HTML5 Canvas and JavaScript"
echo "4. Make it PUBLIC (so you can showcase it!)"
echo "5. DON'T initialize with README (we already have one)"
echo "6. Click 'Create repository'"
echo ""
read -p "Press Enter after you've created the repository..."

echo ""
read -p "Enter your GitHub username: " username

if [ -z "$username" ]; then
    echo "❌ Username required. Exiting."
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
    echo "Your game is now live at:"
    echo "https://github.com/$username/zombie-tower-defense"
    echo ""
    echo "To enable GitHub Pages (free hosting):"
    echo "1. Go to Settings → Pages"
    echo "2. Select 'main' branch"
    echo "3. Your game will be at: https://$username.github.io/zombie-tower-defense/"
else
    echo ""
    echo "❌ Push failed. Make sure:"
    echo "   - You created the repository on GitHub"
    echo "   - You're authenticated (you may need a Personal Access Token)"
    echo "   - The repository name matches: zombie-tower-defense"
fi

