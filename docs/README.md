# Token Counter Documentation

## Quick Links
- [Project Structure](./architecture/project-structure.md)
- [Installation](./setup/installation.md)
- [Token Counting](./features/token-counting/overview.md)
- [API Reference](./utils/token-counter.md)

## Overview

Token Counter is a CLI tool that counts tokens in files using OpenAI's tiktoken library. It supports all OpenAI models and provides accurate token counts for AI model usage estimation.

## Features
- Multi-model token counting (GPT-3.5, GPT-4, and legacy models)
- Support for 40+ file types
- Beautiful formatted output
- Cost estimation for API usage
- Glob pattern file matching
- Verbose file-by-file breakdown

## Documentation Index

### Setup
- [Installation Guide](./setup/installation.md)
- [Configuration](./setup/configuration.md)

### Features
- [Token Counting](./features/token-counting/overview.md)
  - [Implementation Details](./features/token-counting/implementation.md)
  - [Model Support](./features/token-counting/models.md)

### Architecture
- [Project Structure](./architecture/project-structure.md)
- [Code Patterns](./architecture/patterns.md)

### API Reference
- [Token Counter Utility](./utils/token-counter.md)
- [CLI Commands](./utils/cli-commands.md)

### Development
- [Contributing](./development/contributing.md)
- [Testing](./development/testing.md)

## Quick Start

```bash
# Install globally
npm install -g tc

# Count tokens in all files
tc

# Count with model-specific token counts
tc --all-models README.md

# Verbose output
tc --verbose --all-models "src/**/*.ts"
```

## Support

For issues and questions:
- [GitHub Issues](https://github.com/yourusername/token-counter/issues)
- [GitHub Discussions](https://github.com/yourusername/token-counter/discussions)

## License

MIT License - see [LICENSE](../LICENSE) for details.