# Pitchtalks - Word Games

A fun word game platform where you can play letter games and rhyming challenges with friends or solo!

## Features

- 🎮 **Letter Game**: Pick a letter and take turns saying words that start with it
- 🎵 **Rhyming Game**: Rhyme with random words - last person standing wins!
- 🎤 **Voice Input**: Speak your words using your microphone (or type)
- 👥 **Multiplayer**: Play with 1-4 players
- ⏱️ **Timer**: 30-second countdown per turn
- ✅ **Smart Validation**: Only valid words accepted, no repeats, no names

## Docker Setup

This project uses Docker to run Node.js and pnpm in a containerized environment.

### Prerequisites

1. **Install Docker Desktop for Windows**
   - Download from: https://www.docker.com/products/docker-desktop/
   - Run the installer and follow the setup wizard
   - Restart your computer if prompted
   - Make sure Docker Desktop is running (you'll see a whale icon in your system tray)

### Getting Started

1. **Verify Docker is installed:**
   ```bash
   docker --version
   docker-compose --version
   ```

2. **Build and start the container:**
   ```bash
   docker-compose up --build
   ```

3. **Run commands in the container:**
   ```bash
   # Install dependencies (when you add them)
   docker-compose run web pnpm install
   
   # Run development server
   docker-compose run web pnpm dev
   
   # Or start an interactive shell
   docker-compose run web sh
   ```

4. **Stop the container:**
   ```bash
   docker-compose down
   ```

### Quick Commands

- **Start container in background:** `docker-compose up -d`
- **View logs:** `docker-compose logs -f`
- **Execute command in container:** `docker-compose exec web <command>`
- **Remove everything:** `docker-compose down -v`

### Next Steps

Once Docker is running, you can:
1. Choose a web framework (React, Vue, Next.js, etc.)
2. Initialize your project
3. Start building your website!



