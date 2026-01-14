# Token Counting Implementation

## Technical Architecture

### Core Components

#### 1. Tokenization Engine
```typescript
// Uses OpenAI's official tiktoken library
import { encoding_for_model, get_encoding } from 'tiktoken';

function countTokens(text: string, model: string): number {
  try {
    const encoding = encoding_for_model(model);
    const tokens = encoding.encode(text);
    encoding.free();
    return tokens.length;
  } catch (error) {
    // Fallback to cl100k_base encoding
    const encoding = get_encoding('cl100k_base');
    const tokens = encoding.encode(text);
    encoding.free();
    return tokens.length;
  }
}
```

#### 2. File Processing Pipeline
```
Input Files → Filtering → Reading → Tokenization → Aggregation → Output
     ↓           ↓          ↓          ↓            ↓          ↓
  Glob Match → Extension  → UTF-8    → Per Model  → Totals    → Format
  Patterns    Check       Decode     → Counts     → Stats     → Display
```

#### 3. Model Registry
```typescript
const SUPPORTED_MODELS = [
  // GPT-4 Models
  { name: 'gpt-4', displayName: 'GPT-4', context: '8K' },
  { name: 'gpt-4-32k', displayName: 'GPT-4 32K', context: '32K' },

  // GPT-3.5 Models
  { name: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', context: '4K' },
  { name: 'gpt-3.5-turbo-16k', displayName: 'GPT-3.5 Turbo 16K', context: '16K' },

  // Legacy Models
  { name: 'text-davinci-003', displayName: 'DaVinci 3', context: '4K' },
  { name: 'text-davinci-002', displayName: 'DaVinci 2', context: '4K' },
  // ... additional models
];
```

## Algorithm Details

### Token Counting Process

1. **Text Extraction**: Read file content as UTF-8 string
2. **Encoding Selection**: Choose appropriate tiktoken encoding for model
3. **Tokenization**: Convert text to tokens using model's encoding
4. **Memory Cleanup**: Free encoding resources immediately
5. **Fallback Handling**: Use cl100k_base if model-specific encoding fails

### Multi-Model Processing

```typescript
async function processWithAllModels(filePath: string): Promise<ModelResult[]> {
  const content = readFileSync(filePath, 'utf-8');
  const results: ModelResult[] = [];

  for (const model of SUPPORTED_MODELS) {
    const tokens = countTokens(content, model.name);
    const cost = calculateCost(tokens, model.name);

    results.push({
      model: model.displayName,
      tokens,
      cost,
      context: model.context
    });
  }

  return results;
}
```

### Cost Calculation

```typescript
function calculateCost(tokens: number, modelName: string): number {
  const rates = {
    'gpt-4': 0.03,
    'gpt-4-32k': 0.06, // Higher rate for larger context
    'gpt-3.5-turbo': 0.002,
    'gpt-3.5-turbo-16k': 0.004,
    // Legacy model rates...
  };

  const rate = rates[modelName] || 0.002; // Default fallback
  return (tokens / 1000) * rate;
}
```

## Performance Optimizations

### Memory Management
- **Encoding Reuse**: Considered but avoided due to thread safety
- **Immediate Cleanup**: Free encodings after each use
- **Streaming**: Not implemented (files typically small)
- **Caching**: Not implemented (one-time operation)

### File Processing
- **Parallel Processing**: Files processed sequentially (I/O bound)
- **Early Filtering**: Extension check before reading
- **Error Recovery**: Skip problematic files, continue processing
- **Large File Handling**: No size limits, relies on Node.js memory

### Output Optimization
- **Lazy Formatting**: Numbers formatted only for display
- **Conditional Verbose**: Detailed output only when requested
- **Color Coding**: Terminal colors for better readability

## Error Handling Strategy

### File-Level Errors
```typescript
try {
  const result = countFileTokens(filePath);
  results.push(result);
} catch (error) {
  console.warn(chalk.yellow(`Warning: Could not process ${filePath}: ${error.message}`));
  // Continue processing other files
}
```

### Tokenization Errors
- **Model Not Found**: Fallback to cl100k_base encoding
- **Encoding Failure**: Graceful degradation with warning
- **Memory Issues**: Allow Node.js to handle (typical files small)

### CLI Errors
- **Invalid Arguments**: Commander.js handles validation
- **Missing Files**: Clear error messages with suggestions
- **Permission Issues**: Informative warnings, continue processing

## Data Structures

### Core Interfaces
```typescript
interface TokenCountResult {
  file: string;
  tokens: number;
  characters: number;
  lines: number;
}

interface ModelResult {
  model: string;
  tokens: number;
  cost: number;
  context: string;
}

interface TotalResult {
  totalTokens: number;
  totalCharacters: number;
  totalLines: number;
  fileCount: number;
  files: TokenCountResult[];
  modelBreakdown?: ModelResult[];
}
```

### Configuration Constants
```typescript
const SUPPORTED_EXTENSIONS = [
  '.js', '.jsx', '.ts', '.tsx', '.py', '.java',
  '.cpp', '.c', '.cs', '.php', '.rb', '.go',
  // ... 30+ more extensions
];

const MODEL_RATES = {
  'gpt-4': { input: 0.03, output: 0.06 },
  'gpt-3.5-turbo': { input: 0.002, output: 0.002 },
  // ... all supported models
};
```

## Testing Strategy

### Unit Tests
- **Token Counting**: Verify accuracy against known inputs
- **File Processing**: Test various file types and encodings
- **Error Handling**: Test edge cases and error conditions
- **Cost Calculation**: Verify pricing calculations

### Integration Tests
- **CLI Interface**: Test command-line arguments and options
- **File Patterns**: Test glob pattern matching
- **Output Formats**: Verify formatted output and colors
- **Large Files**: Test performance with large codebases

### Performance Tests
- **Speed**: Measure processing time for various file sizes
- **Memory**: Monitor memory usage during processing
- **Scalability**: Test with large numbers of files

## Extension Points

### Adding New Models
1. **Update SUPPORTED_MODELS array**
2. **Add pricing to MODEL_RATES**
3. **Test with tiktoken library**
4. **Update documentation**

### Adding New File Types
1. **Add extension to SUPPORTED_EXTENSIONS**
2. **Test file reading and encoding**
3. **Verify tokenization works**
4. **Update documentation**

### Custom Output Formats
1. **Create new formatter functions**
2. **Add CLI options**
3. **Implement output logic**
4. **Test with various inputs**

## Security Considerations

### File Access
- **Path Traversal**: Resolved paths prevent directory traversal
- **Permission Checks**: Respect file system permissions
- **Binary Files**: Skip non-text files automatically

### Memory Safety
- **Large Files**: No explicit limits, relies on system memory
- **Encoding Cleanup**: Explicit resource cleanup prevents leaks
- **Error Recovery**: Isolated errors don't crash entire process

### Input Validation
- **File Paths**: Validate and resolve all input paths
- **Model Names**: Restrict to known supported models
- **CLI Arguments**: Commander.js provides input validation