# Token Counter Utility

## Function Reference

### `countTokens(text: string, model?: string): number`

Counts tokens in a text string using the specified OpenAI model.

**Parameters:**
- `text` (string): The text to tokenize
- `model` (string, optional): OpenAI model name. Default: `'gpt-3.5-turbo'`

**Returns:** Number of tokens in the text

**Example:**
```typescript
import { countTokens } from 'tc';

const text = "Hello, world!";
const tokens = countTokens(text); // Returns: 4
const gpt4Tokens = countTokens(text, 'gpt-4'); // Returns: 4
```

### `formatNumber(num: number): string`

Formats large numbers with K/M suffixes for readability.

**Parameters:**
- `num` (number): The number to format

**Returns:** Formatted string (e.g., "1.5K", "2.3M")

**Example:**
```typescript
import { formatNumber } from 'tc';

formatNumber(1500); // "1.5K"
formatNumber(2300000); // "2.3M"
formatNumber(500); // "500"
```

### `processFiles(patterns: string[]): Promise<TotalResult>`

Processes multiple files matching the given patterns and returns aggregated results.

**Parameters:**
- `patterns` (string[]): Array of glob patterns to match files

**Returns:** Promise resolving to `TotalResult` object

**Example:**
```typescript
import { processFiles } from 'tc';

const result = await processFiles(['src/**/*.ts', 'README.md']);
// result.totalTokens, result.totalCharacters, etc.
```

## Type Definitions

### `TokenCountResult`
```typescript
interface TokenCountResult {
  file: string;        // File path
  tokens: number;      // Token count for the file
  characters: number;  // Character count
  lines: number;       // Line count
}
```

### `ModelResult`
```typescript
interface ModelResult {
  model: string;       // Model name (e.g., "GPT-4")
  tokens: number;      // Token count for this model
  cost: number;        // Estimated API cost in dollars
  context: string;     // Context window size (e.g., "8K")
}
```

### `TotalResult`
```typescript
interface TotalResult {
  totalTokens: number;
  totalCharacters: number;
  totalLines: number;
  fileCount: number;
  files: TokenCountResult[];
  modelBreakdown?: ModelResult[]; // Present when using --all-models
}
```

## Constants

### `SUPPORTED_EXTENSIONS`
Array of supported file extensions:
```typescript
const SUPPORTED_EXTENSIONS = [
  '.js', '.jsx', '.ts', '.tsx', '.py', '.java',
  '.cpp', '.c', '.cs', '.php', '.rb', '.go',
  '.rs', '.swift', '.kt', '.scala', '.clj',
  '.hs', '.ml', '.fs', '.elm', '.dart', '.lua',
  '.r', '.sh', '.bash', '.zsh', '.fish', '.ps1',
  '.sql', '.html', '.htm', '.xml', '.css',
  '.scss', '.sass', '.less', '.json', '.yaml',
  '.yml', '.toml', '.ini', '.cfg', '.conf',
  '.md', '.markdown', '.txt', '.rst', '.tex',
  '.latex', '.vue', '.svelte', '.astro'
];
```

### `SUPPORTED_MODELS`
Array of supported OpenAI models:
```typescript
const SUPPORTED_MODELS = [
  { name: 'gpt-4', displayName: 'GPT-4', context: '8K' },
  { name: 'gpt-4-32k', displayName: 'GPT-4 32K', context: '32K' },
  { name: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', context: '4K' },
  { name: 'gpt-3.5-turbo-16k', displayName: 'GPT-3.5 Turbo 16K', context: '16K' },
  // ... and many more legacy models
];
```

## CLI Usage

### Command Line Interface

The utility is also available as a command-line tool:

```bash
# Basic usage
tc [patterns...]

# Options
tc [options] [patterns...]
```

### CLI Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--all-models` | `-a` | Show token counts for all supported models | `false` |
| `--verbose` | `-v` | Show detailed file-by-file results | `false` |
| `--model <model>` | `-m` | OpenAI model for tokenization | `gpt-3.5-turbo` |
| `--exclude <patterns>` | `-e` | Comma-separated exclude patterns | `none` |
| `--json` | `-j` | Output results as JSON | `false` |
| `--help` | `-h` | Show help information | |
| `--version` | `-V` | Show version number | |

### CLI Examples

```bash
# Count tokens with all models
tc --all-models README.md

# Verbose output with all models
tc --all-models --verbose "src/**/*.ts"

# JSON output for scripting
tc --json "src/**/*.{js,ts}" > results.json

# Exclude node_modules
tc --exclude "node_modules/**" --all-models
```

## Advanced Usage

### Programmatic Usage

```typescript
import { countTokens, processFiles, SUPPORTED_MODELS } from 'tc';

// Count tokens for specific text
const text = "Your text here";
const tokens = countTokens(text, 'gpt-4');

// Process files with all models
const patterns = ['src/**/*.ts'];
const results = await processFiles(patterns);

// Access model-specific results
results.modelBreakdown?.forEach(model => {
  console.log(`${model.model}: ${model.tokens} tokens ($${model.cost})`);
});
```

### Custom Integration

```typescript
// Create a custom token counter
function customTokenCounter(text: string): { [model: string]: number } {
  const results: { [model: string]: number } = {};

  SUPPORTED_MODELS.forEach(model => {
    results[model.name] = countTokens(text, model.name);
  });

  return results;
}
```

### Batch Processing

```typescript
// Process multiple file sets
async function batchProcess(fileSets: string[][]): Promise<TotalResult[]> {
  const results: TotalResult[] = [];

  for (const fileSet of fileSets) {
    const result = await processFiles(fileSet);
    results.push(result);
  }

  return results;
}
```

## Error Handling

### File Processing Errors
```typescript
try {
  const results = await processFiles(['src/**/*.ts']);
  console.log(`Processed ${results.fileCount} files`);
} catch (error) {
  console.error('Processing failed:', error.message);
}
```

### Tokenization Errors
```typescript
try {
  const tokens = countTokens(text, 'invalid-model');
} catch (error) {
  // Falls back to cl100k_base encoding
  console.warn('Using fallback encoding');
}
```

## Performance Considerations

### Memory Usage
- Files are read completely into memory
- Large files may require significant RAM
- Consider splitting very large files

### Processing Speed
- Tokenization is CPU-intensive
- Processing speed: ~1000 files/second (typical)
- All-models mode: ~10x slower than single model

### Optimizations
- Files are processed sequentially
- Early filtering by extension
- Immediate cleanup of tokenization resources

## Testing

### Unit Tests
```typescript
import { countTokens, formatNumber } from 'tc';

describe('Token Counter', () => {
  test('counts tokens accurately', () => {
    const text = 'Hello world';
    expect(countTokens(text)).toBe(2);
  });

  test('formats numbers correctly', () => {
    expect(formatNumber(1500)).toBe('1.5K');
    expect(formatNumber(2300000)).toBe('2.3M');
  });
});
```

### Integration Tests
```typescript
describe('File Processing', () => {
  test('processes multiple files', async () => {
    const results = await processFiles(['test/**/*.txt']);
    expect(results.fileCount).toBeGreaterThan(0);
  });
});
```