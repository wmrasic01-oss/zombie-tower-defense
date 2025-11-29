#!/bin/bash

# Script to push Zombie Tower Defense to GitHub

echo "🚀 Pushing Zombie Tower Defense to GitHub..."
echo ""

# Check if remote exists
if git remote get-url origin &>/dev/null; then
    echo "✅ Remote 'origin' already exists"
    git remote -v
else
    echo "📝 Setting up GitHub remote..."
    echo ""
    echo "Please create a new repository on GitHub first:"
    echo "1. Go to https://github.com/new"
    echo "2. Name it: zombie-tower-defense"
    echo "3. Don't initialize with README (we already have one)"
    echo "4. Copy the repository URL"
    echo ""
    read -p "Enter your GitHub repository URL (e.g., https://github.com/username/zombie-tower-defense.git): " repo_url
    
    if [ -n "$repo_url" ]; then
        git remote add origin "$repo_url"
        echo "✅ Remote added: $repo_url"
    else
        echo "❌ No URL provided. Exiting."
        exit 1
    fi
fi

echo ""
echo "📤 Pushing to GitHub..."
git branch -M main
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo ""
    echo "Your game is now live at:"
    git remote get-url origin | sed 's/\.git$//'
else
    echo ""
    echo "❌ Push failed. Make sure:"
    echo "   - You have a GitHub repository created"
    echo "   - You're authenticated with GitHub"
    echo "   - The repository URL is correct"
fi

