# Project Structure

## Overview

Token Counter follows a clean, modular architecture designed for maintainability and extensibility. The project is structured as an NPX-compatible CLI tool built with TypeScript.

## Directory Structure

```
tc/
├── bin/                          # Executable scripts
│   └── tc.js         # Main executable entry point
├── src/                          # Source TypeScript files
│   └── index.ts                 # Main application logic
├── dist/                         # Compiled JavaScript output
│   ├── index.js                 # Compiled main script
│   ├── index.d.ts              # TypeScript declarations
│   └── *.map                   # Source maps
├── docs/                         # Documentation
│   ├── README.md                # Documentation index
│   ├── architecture/            # Architecture documentation
│   ├── features/                # Feature documentation
│   ├── utils/                   # Utility documentation
│   └── setup/                   # Setup documentation
├── node_modules/                 # Dependencies (gitignored)
├── package.json                  # NPM package configuration
├── tsconfig.json                 # TypeScript configuration
├── README.md                     # Main project README
├── LICENSE                       # MIT license
├── .gitignore                    # Git ignore rules
└── .npmignore                    # NPM publish exclusions
```

## Key Files

### Core Files
- **`bin/tc.js`**: Executable entry point that loads the compiled JavaScript
- **`src/index.ts`**: Main TypeScript source containing all logic
- **`package.json`**: NPM configuration with CLI setup and dependencies

### Configuration Files
- **`tsconfig.json`**: TypeScript compiler configuration
- **`.gitignore`**: Git ignore patterns for development files
- **`.npmignore`**: NPM publish exclusions to keep package size small

### Documentation
- **`docs/`**: Comprehensive documentation following feature-driven structure
- **`README.md`**: User-facing documentation with examples

## Architecture Principles

### 1. Single Responsibility
Each file has a clear, single purpose:
- `bin/tc.js`: Only handles CLI execution
- `src/index.ts`: Contains all business logic
- `package.json`: Only package configuration

### 2. CLI-First Design
Built specifically as a CLI tool with:
- Commander.js for argument parsing
- Proper exit codes and error handling
- Help text and version information

### 3. TypeScript Benefits
- Type safety for complex tokenization logic
- Better IDE support and refactoring
- Self-documenting code with interfaces

### 4. Documentation-Driven
- Code includes documentation references
- Separate detailed docs for complex logic
- Examples and usage patterns documented

## Dependencies

### Runtime Dependencies
- **`tiktoken`**: OpenAI's official tokenization library
- **`commander`**: CLI argument parsing and help generation
- **`chalk`**: Terminal colors and formatting
- **`glob`**: File pattern matching

### Development Dependencies
- **`typescript`**: TypeScript compiler
- **`@types/node`**: Node.js type definitions
- **`ts-node`**: TypeScript execution for development
- **`jest`**: Testing framework (future use)

## Build Process

### Development
```bash
npm run dev          # Run with ts-node for development
```

### Production
```bash
npm run build        # Compile TypeScript to JavaScript
npm run prepublishOnly  # Build before publishing
```

### Publishing
Only `dist/`, `bin/`, and essential files are published to NPM, keeping the package lightweight.

## File Size Management

### Hard Limits
- Individual files: 500 lines maximum
- Functions: 50 lines maximum (refactor if exceeded)
- Maintains clean, readable code

### Organization Rules
- Related functionality grouped in feature folders
- Shared utilities in dedicated locations
- Clear import/export patterns

## Extension Points

### Adding New Models
Models are defined in the `SUPPORTED_MODELS` array in `src/index.ts`. Adding new models requires:
1. Adding to the array
2. Testing with tiktoken
3. Updating documentation

### Adding File Types
File extensions are defined in `SUPPORTED_EXTENSIONS`. Adding support requires:
1. Adding to the array
2. Testing file reading
3. Updating documentation

### Adding Output Formats
Output formatting is centralized in formatting functions. New formats can be added by:
1. Creating new formatter functions
2. Updating the output logic
3. Adding CLI options