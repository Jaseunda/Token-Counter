# Installation Guide

## Prerequisites

Before installing Token Counter, ensure you have:

- **Node.js**: Version 14.0.0 or higher
- **npm**: Usually comes with Node.js
- **Terminal/Command Prompt**: For running commands

```bash
# Check Node.js version
node --version

# Check npm version
npm --version
```

## Installation Methods

### Global Installation (Recommended)

Install globally to use `tc` from anywhere:

```bash
npm install -g tc
```

**Verify installation:**
```bash
tc --version
```

### Local Installation

Install in a specific project:

```bash
npm install tc --save-dev
```

**Use with npx:**
```bash
npx tc
```

### Run Without Installation

Use directly with npx (no installation needed):

```bash
npx tc
```

## Post-Installation Setup

### Verify Installation
```bash
# Check if tc is available
which tc

# Or check version
tc --version
```

### Update PATH (if needed)

If `tc` is not found after global installation:

**macOS/Linux:**
```bash
# Add npm global bin to PATH
echo 'export PATH="$(npm config get prefix)/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

**Windows:**
```cmd
# Get npm global bin path
npm config get prefix

# Add to PATH environment variable
# (Path will be shown, add it to your system PATH)
```

## Troubleshooting

### Common Installation Issues

#### Permission Errors
```bash
# If you get permission errors during global install
sudo npm install -g tc

# Or use a Node Version Manager (recommended)
```

#### Node.js Version Too Old
```bash
# Update Node.js using nvm (macOS/Linux)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install node
nvm use node

# Or download latest version from nodejs.org
```

#### npm Cache Issues
```bash
# Clear npm cache
npm cache clean --force

# Reinstall
npm install -g tc
```

### Verification Steps

After installation, verify everything works:

```bash
# 1. Check version
tc --version

# 2. View help
tc --help

# 3. Test with a file
echo "Hello World" > test.txt
tc test.txt
rm test.txt
```

## Development Installation

If you want to contribute or modify the code:

```bash
# Clone the repository
git clone https://github.com/yourusername/tc.git
cd tc

# Install dependencies
npm install

# Build the project
npm run build

# Test locally
npm run dev

# Or test the built version
node dist/index.js
```

## Environment Setup

### For Development

Create a `.env` file for development settings:

```bash
# Copy example environment file
cp .env.example .env

# Edit as needed
nano .env
```

### IDE Setup

**Visual Studio Code:**
- Install TypeScript extension
- Configure workspace settings for Node.js development

**Other Editors:**
- Ensure TypeScript language support
- Configure Node.js debugging

## Uninstallation

### Global Uninstallation
```bash
npm uninstall -g tc
```

### Local Uninstallation
```bash
npm uninstall tc
```

### Complete Cleanup
```bash
# Remove global installation and cache
npm uninstall -g tc
npm cache clean --force
```

## Alternative Installation Methods

### Using Yarn
```bash
# Global install with yarn
yarn global add tc

# Local install with yarn
yarn add tc --dev
```

### Using pnpm
```bash
# Global install with pnpm
pnpm add -g tc

# Local install with pnpm
pnpm add tc --save-dev
```

### Manual Installation

For air-gapped environments:

```bash
# Download the package
npm pack tc

# Install from local file
npm install -g tc-1.0.0.tgz
```

## Platform-Specific Notes

### macOS
- Works with both Intel and Apple Silicon
- May require Xcode Command Line Tools for native dependencies

### Linux
- Compatible with all major distributions
- May require additional build tools for native dependencies

### Windows
- Compatible with Windows 10/11
- May require Visual Studio Build Tools for native dependencies
- Use Git Bash or PowerShell for best experience

### Docker
```dockerfile
FROM node:18-alpine
RUN npm install -g tc
CMD ["tc"]
```

## Next Steps

After installation, check out:

- [Quick Start Guide](../features/token-counting/overview.md#quick-start)
- [Configuration Options](../setup/configuration.md)
- [Usage Examples](../features/token-counting/overview.md#usage-examples)