# How to Push Your Code to GitLab

## Step 1: Install Git

If Git is not installed on your Windows machine:

1. **Download Git for Windows:**
   - Go to: https://git-scm.com/download/win
   - Download and run the installer
   - Use default settings (just click "Next" through the installer)

2. **Verify installation:**
   ```bash
   git --version
   ```

## Step 2: Create a GitLab Repository

1. **Go to GitLab:**
   - Visit: https://gitlab.com (or your GitLab instance)
   - Sign in or create an account

2. **Create a new project:**
   - Click the "+" button in the top bar
   - Select "New project/repository"
   - Choose "Create blank project"
   - Enter project name: `pitchtalks` (or your preferred name)
   - Set visibility (Private/Public)
   - **DO NOT** initialize with a README (we already have files)
   - Click "Create project"

3. **Copy the repository URL:**
   - GitLab will show you the repository URL
   - It will look like: `https://gitlab.com/yourusername/pitchtalks.git`
   - Copy this URL (you'll need it in Step 4)

## Step 3: Initialize Git in Your Project

Open PowerShell in your project directory (`C:\Users\aragorn\Documents\American_Made`) and run:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Pitchtalks word game"
```

## Step 4: Connect to GitLab and Push

```bash
# Add GitLab as remote (replace with your actual GitLab URL)
git remote add origin https://gitlab.com/yourusername/pitchtalks.git

# Rename default branch to main (if needed)
git branch -M main

# Push to GitLab
git push -u origin main
```

**Note:** GitLab may ask for your credentials:
- **Username:** Your GitLab username
- **Password:** Use a **Personal Access Token** (not your regular password)
  - Go to GitLab → Settings → Access Tokens
  - Create token with `write_repository` scope
  - Use this token as your password

## Step 5: Verify

1. Go back to your GitLab project page
2. You should see all your files there!
3. Your code is now on GitLab! 🎉

## Future Updates

Whenever you make changes and want to push them:

```bash
# Check what changed
git status

# Add changed files
git add .

# Commit changes
git commit -m "Description of your changes"

# Push to GitLab
git push
```

## Important Notes

- **Never commit `.env` files** - They contain sensitive information (already in `.gitignore`)
- **Never commit `node_modules`** - Too large, will be installed via `package.json` (already in `.gitignore`)
- The `.gitignore` file is already set up to exclude sensitive/unnecessary files

## Troubleshooting

### If you get "fatal: not a git repository"
- Make sure you're in the project directory
- Run `git init` first

### If you get authentication errors
- Use a Personal Access Token instead of password
- Or set up SSH keys for GitLab

### If you want to change the remote URL later
```bash
git remote set-url origin https://gitlab.com/yourusername/pitchtalks.git
```

