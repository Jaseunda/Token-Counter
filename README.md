# tc - Token Counter

A powerful CLI tool to count tokens in your files using OpenAI's tiktoken library. Perfect for developers working with AI models who need to estimate token usage and API costs.

## Features

- 🚀 **Fast token counting** using OpenAI's tiktoken
- 📁 **Multi-file support** with glob patterns
- 🎨 **Beautiful output** with formatted numbers (1.3K, 1M, etc.)
- 💰 **Cost estimation** for GPT-3.5 and GPT-4 API calls
- 🔍 **Detailed file breakdown** with verbose mode
- 🌍 **Wide language support** - 40+ file extensions
- ⚡ **Glob pattern matching** for flexible file selection
- 🚫 **Exclude patterns** to skip unwanted files

## Installation

### Global Installation (Recommended)
```bash
npm install -g tc
```

### Local Installation
```bash
npm install tc
```

### Run with npx (No installation needed)
```bash
npx tc
```

## Usage

### Basic Usage
```bash
# Count tokens in all supported files in current directory
tc

# Count tokens in specific files
tc src/**/*.js
tc README.md package.json

# Count tokens in a directory recursively
tc "src/**/*.{js,ts,py}"

# Count tokens in multiple patterns
tc "src/**/*.js" "tests/**/*.js" "docs/**/*.md"

# Count tokens in log files
tc "*.log" "/var/log/**/*.log"

# Count tokens in entire directories
tc ~/Documents/ ~/.labs/logs/
```

### Multi-Model Analysis

```bash
# Show token counts for all supported models
tc --all-models README.md

# Compare models with cost estimates
tc --all-models --cost README.md

# Verbose comparison across all models
tc --all-models --verbose "src/**/*.{js,ts}"
```

### Cost Analysis

```bash
# Show cost estimates (hidden by default)
tc --cost

# Combine with other options
tc --verbose --cost --model gpt-4 "src/**/*.ts"
```

### Advanced Usage

```bash
# Verbose output with file details
tc --verbose

# Exclude certain files or directories
tc --exclude "node_modules/**,*.min.js"

# Use different OpenAI model for tokenization
tc --model gpt-4 "src/**/*.ts"

# Show costs only when requested
tc --cost

# Combine options
tc --verbose --model gpt-4 --exclude "dist/**,*.test.js" "src/**/*.{ts,js}" --cost
```

## Examples

### Example Output
```
Scanning files...

Token Counter Results

Total Tokens: 2.5K
Total Characters: 15.7K
Total Lines: 450
Files Processed: 12

Estimated API Costs:
  GPT-3.5 Turbo: $0.0050
  GPT-4:         $0.0750
```

### Verbose Output
```
Scanning files...

Token Counter Results

Total Tokens: 2.5K
Total Characters: 15.7K
Total Lines: 450
Files Processed: 12

File Details:
────────────────────────────────────────────────────────────────────────────────
  1. src/index.ts
    Tokens:      456 | Chars:     2.1K | Lines:     89
  2. src/utils.ts
    Tokens:      234 | Chars:     1.5K | Lines:     67
  3. README.md
    Tokens:      123 | Chars:       890 | Lines:     45
  ...

💰 Estimated API Costs:
  GPT-3.5 Turbo: $0.0050
  GPT-4:         $0.0750
```

## Supported File Types

The tool automatically detects and processes files with these extensions:

**Programming Languages:**
- JavaScript: `.js`, `.jsx`
- TypeScript: `.ts`, `.tsx`
- Python: `.py`
- Java: `.java`
- C/C++: `.c`, `.cpp`
- C#: `.cs`
- PHP: `.php`
- Ruby: `.rb`
- Go: `.go`
- Rust: `.rs`
- Swift: `.swift`
- Kotlin: `.kt`
- Scala: `.scala`
- Clojure: `.clj`
- Haskell: `.hs`
- OCaml: `.ml`
- F#: `.fs`
- Elm: `.elm`
- Dart: `.dart`
- Lua: `.lua`
- R: `.r`

**Web Technologies:**
- HTML: `.html`, `.htm`
- CSS: `.css`, `.scss`, `.sass`, `.less`
- XML: `.xml`
- Vue: `.vue`
- Svelte: `.svelte`
- Astro: `.astro`

**Configuration & Data:**
- JSON: `.json`
- YAML: `.yaml`, `.yml`
- TOML: `.toml`
- INI/CFG: `.ini`, `.cfg`, `.conf`

**Documentation:**
- Markdown: `.md`, `.markdown`
- Plain Text: `.txt`
- reStructuredText: `.rst`
- LaTeX: `.tex`, `.latex`

**Shell Scripts:**
- Bash/Zsh: `.sh`, `.bash`, `.zsh`
- Fish: `.fish`
- PowerShell: `.ps1`

**Databases:**
- SQL: `.sql`

**Logs & Data:**
- Log files: `.log`

## Command Line Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--verbose` | `-v` | Show detailed file-by-file results | `false` |
| `--all-models` | `-a` | Show token counts for all supported models | `false` |
| `--cost` | `-c` | Show API cost estimates | `false` |
| `--model <model>` | `-m` | Model to use for tokenization | `gpt-3.5-turbo` |
| `--exclude <patterns>` | `-e` | Comma-separated exclude patterns | `none` |
| `--help` | `-h` | Show help information | |
| `--version` | `-V` | Show version number | |

## Supported Models

### OpenAI Models
- `gpt-3.5-turbo` (default)
- `gpt-3.5-turbo-16k`
- `gpt-4`
- `gpt-4-32k`
- `text-davinci-003`
- `text-davinci-002`
- `text-curie-001`
- `text-babbage-001`
- `text-ada-001`
- `davinci` (legacy)
- `curie` (legacy)
- `babbage` (legacy)
- `ada` (legacy)

### xAI Models
- `grok-2` - Grok-2 (Grok 2.0)
- `grok-1` - Grok-1 (original Grok)

### Google Gemini Models
- `gemini-pro` - Gemini Pro
- `gemini-pro-vision` - Gemini Pro Vision
- `gemini-ultra` - Gemini Ultra

## API Cost Estimation

The tool provides estimated costs for OpenAI API calls based on current pricing:

- **GPT-3.5 Turbo**: $0.002 per 1K tokens
- **GPT-4**: $0.03 per 1K tokens

*Note: Prices are subject to change. Check OpenAI's pricing page for current rates.*

## File Type Support

The tool supports all the file extensions listed above, plus any text file regardless of extension. This means you can analyze log files, configuration files, data files, and any other text content even if the extension isn't explicitly listed.

Directory paths are automatically converted to recursive glob patterns (e.g., `~/logs/` becomes `~/logs/**/*`), so you can easily analyze entire directory trees.

## Development

### Prerequisites
- Node.js 14+
- npm or yarn

### Setup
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
```

### Testing
```bash
# Run tests
npm test

# Test the built package
npx .
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- NPM: [@yourusername](https://www.npmjs.com/~yourusername)

## Related Projects

- [tiktoken](https://github.com/openai/tiktoken) - OpenAI's tokenization library
- [openai-tc](https://github.com/yourusername/openai-tc) - Alternative implementation