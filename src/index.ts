#!/usr/bin/env node

import { Command } from 'commander';
import { readFileSync, existsSync, statSync } from 'fs';
import { join, extname, resolve } from 'path';
import { glob } from 'glob';
import chalk from 'chalk';
import { encoding_for_model, get_encoding } from 'tiktoken';

interface TokenCountResult {
  file: string;
  tokens: number;
  characters: number;
  lines: number;
  modelBreakdown?: ModelResult[];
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

const SUPPORTED_EXTENSIONS = [
  '.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.cs',
  '.php', '.rb', '.go', '.rs', '.swift', '.kt', '.scala', '.clj',
  '.hs', '.ml', '.fs', '.elm', '.dart', '.lua', '.r', '.sh', '.bash',
  '.zsh', '.fish', '.ps1', '.sql', '.html', '.htm', '.xml', '.css',
  '.scss', '.sass', '.less', '.json', '.yaml', '.yml', '.toml',
  '.ini', '.cfg', '.conf', '.md', '.markdown', '.txt', '.rst',
  '.tex', '.latex', '.vue', '.svelte', '.astro', '.log'
];

const SUPPORTED_MODELS = [
  // GPT-4 Models
  { name: 'gpt-4', displayName: 'GPT-4', context: '8K', inputCost: 0.03, outputCost: 0.06 },
  { name: 'gpt-4-32k', displayName: 'GPT-4 32K', context: '32K', inputCost: 0.06, outputCost: 0.12 },

  // GPT-3.5 Models
  { name: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', context: '4K', inputCost: 0.002, outputCost: 0.002 },
  { name: 'gpt-3.5-turbo-16k', displayName: 'GPT-3.5 Turbo 16K', context: '16K', inputCost: 0.004, outputCost: 0.004 },

  // xAI Models
  { name: 'grok-2', displayName: 'Grok-2', context: '128K', inputCost: 0.005, outputCost: 0.01 },
  { name: 'grok-1', displayName: 'Grok-1', context: '128K', inputCost: 0.003, outputCost: 0.006 },

  // Google Gemini Models
  { name: 'gemini-pro', displayName: 'Gemini Pro', context: '32K', inputCost: 0.001, outputCost: 0.002 },
  { name: 'gemini-pro-vision', displayName: 'Gemini Pro Vision', context: '16K', inputCost: 0.001, outputCost: 0.002 },
  { name: 'gemini-ultra', displayName: 'Gemini Ultra', context: '32K', inputCost: 0.01, outputCost: 0.02 },

  // Legacy Models
  { name: 'text-davinci-003', displayName: 'DaVinci 3', context: '4K', inputCost: 0.02, outputCost: 0.02 },
  { name: 'text-davinci-002', displayName: 'DaVinci 2', context: '4K', inputCost: 0.02, outputCost: 0.02 },
  { name: 'text-curie-001', displayName: 'Curie', context: '2K', inputCost: 0.002, outputCost: 0.002 },
  { name: 'text-babbage-001', displayName: 'Babbage', context: '2K', inputCost: 0.0005, outputCost: 0.0005 },
  { name: 'text-ada-001', displayName: 'Ada', context: '2K', inputCost: 0.0004, outputCost: 0.0004 },
  { name: 'davinci', displayName: 'Legacy DaVinci', context: '4K', inputCost: 0.02, outputCost: 0.02 },
  { name: 'curie', displayName: 'Legacy Curie', context: '2K', inputCost: 0.002, outputCost: 0.002 },
  { name: 'babbage', displayName: 'Legacy Babbage', context: '2K', inputCost: 0.0005, outputCost: 0.0005 },
  { name: 'ada', displayName: 'Legacy Ada', context: '2K', inputCost: 0.0004, outputCost: 0.0004 }
];

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

function calculateCost(tokens: number, modelName: string): number {
  const model = SUPPORTED_MODELS.find(m => m.name === modelName);
  if (!model) return 0;

  // Use input cost for estimation (most common use case)
  return (tokens / 1000) * model.inputCost;
}

function countTokens(text: string, model: string = 'gpt-3.5-turbo'): number {
  // Handle non-OpenAI models with approximations
  if (model.startsWith('grok-') || model.startsWith('gemini-')) {
    // Use GPT-4 encoding as a reasonable approximation for xAI and Google models
    try {
      const encoding = encoding_for_model('gpt-4');
      const tokens = encoding.encode(text);
      encoding.free();
      return tokens.length;
    } catch (error) {
      const encoding = get_encoding('cl100k_base');
      const tokens = encoding.encode(text);
      encoding.free();
      return tokens.length;
    }
  }

  try {
    const encoding = encoding_for_model(model as any);
    const tokens = encoding.encode(text);
    encoding.free();
    return tokens.length;
  } catch (error) {
    // Fallback to cl100k_base encoding (used by GPT-3.5/4)
    const encoding = get_encoding('cl100k_base');
    const tokens = encoding.encode(text);
    encoding.free();
    return tokens.length;
  }
}

function countTokensForAllModels(text: string): ModelResult[] {
  return SUPPORTED_MODELS.map(model => ({
    model: model.displayName,
    tokens: countTokens(text, model.name),
    cost: calculateCost(countTokens(text, model.name), model.name),
    context: model.context
  }));
}

function countFileTokens(filePath: string, allModels: boolean = false): TokenCountResult {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').length;
  const characters = content.length;
  const tokens = countTokens(content);

  const result: TokenCountResult = {
    file: filePath,
    tokens,
    characters,
    lines
  };

  if (allModels) {
    (result as any).modelBreakdown = countTokensForAllModels(content);
  }

  return result;
}

async function processFiles(patterns: string[], allModels: boolean = false): Promise<TotalResult> {
  const files: TokenCountResult[] = [];
  let totalTokens = 0;
  let totalCharacters = 0;
  let totalLines = 0;
  let modelBreakdown: ModelResult[] | undefined;

  // If all models requested, we'll aggregate token counts across all models
  const aggregatedModelTokens: { [model: string]: number } = {};

  for (const pattern of patterns) {
    try {
      const matches = await glob(pattern, {
        absolute: true,
        nodir: true
      });

      for (const filePath of matches) {
        if (existsSync(filePath) && statSync(filePath).isFile()) {
          const ext = extname(filePath).toLowerCase();
          if (SUPPORTED_EXTENSIONS.includes(ext) || ext === '') {
            const result = countFileTokens(filePath, allModels);
            files.push(result);
            totalTokens += result.tokens;
            totalCharacters += result.characters;
            totalLines += result.lines;

            // Aggregate model token counts across all files
            if (allModels && result.modelBreakdown) {
              result.modelBreakdown.forEach(modelResult => {
                if (!aggregatedModelTokens[modelResult.model]) {
                  aggregatedModelTokens[modelResult.model] = 0;
                }
                aggregatedModelTokens[modelResult.model] += modelResult.tokens;
              });
            }
          }
        }
      }
    } catch (error) {
      console.warn(chalk.yellow(`Warning: Could not process pattern "${pattern}": ${(error as Error).message}`));
    }
  }

  // Convert aggregated tokens to model breakdown
  if (allModels && Object.keys(aggregatedModelTokens).length > 0) {
    modelBreakdown = SUPPORTED_MODELS.map(model => ({
      model: model.displayName,
      tokens: aggregatedModelTokens[model.displayName] || 0,
      cost: calculateCost(aggregatedModelTokens[model.displayName] || 0, model.name),
      context: model.context
    }));
  }

  return {
    totalTokens,
    totalCharacters,
    totalLines,
    fileCount: files.length,
    files,
    modelBreakdown
  };
}

function printResults(results: TotalResult, verbose: boolean = false, allModels: boolean = false, showCosts: boolean = true): void {
  if (allModels && results.modelBreakdown) {
    printMultiModelResults(results, verbose, showCosts);
  } else {
    printStandardResults(results, verbose, showCosts);
  }
}

function printStandardResults(results: TotalResult, verbose: boolean = false, showCosts: boolean = false): void {
  console.log(chalk.bold.blue('\nToken Counter Results\n'));

  if (results.fileCount === 0) {
    console.log(chalk.yellow('No files found to process.'));
    return;
  }

  console.log(chalk.green(`Total Tokens: ${chalk.bold(formatNumber(results.totalTokens))}`));
  console.log(chalk.cyan(`Total Characters: ${chalk.bold(formatNumber(results.totalCharacters))}`));
  console.log(chalk.magenta(`Total Lines: ${chalk.bold(formatNumber(results.totalLines))}`));
  console.log(chalk.white(`Files Processed: ${chalk.bold(results.fileCount.toString())}\n`));

  if (verbose && results.files.length > 0) {
    console.log(chalk.bold('File Details:'));
    console.log('─'.repeat(80));

    results.files.forEach((file, index) => {
      const shortPath = file.file.length > 60 ? '...' + file.file.slice(-57) : file.file;
      console.log(
        `${chalk.gray((index + 1).toString().padStart(3))}. ${shortPath}`
      );
      console.log(
        `    ${chalk.green('Tokens:')} ${formatNumber(file.tokens).padStart(8)} | ` +
        `${chalk.cyan('Chars:')} ${formatNumber(file.characters).padStart(8)} | ` +
        `${chalk.magenta('Lines:')} ${formatNumber(file.lines).padStart(6)}`
      );
      console.log('');
    });
  }

  // Token cost estimates (approximate)
  const gpt35Cost = (results.totalTokens / 1000) * 0.002; // $0.002 per 1K tokens
  const gpt4Cost = (results.totalTokens / 1000) * 0.03;   // $0.03 per 1K tokens

  if (showCosts) {
    console.log(chalk.bold('Estimated API Costs:'));
    console.log(`  GPT-3.5 Turbo: ${chalk.green('$' + gpt35Cost.toFixed(4))}`);
    console.log(`  GPT-4:         ${chalk.red('$' + gpt4Cost.toFixed(4))}\n`);
  }
}

function printMultiModelResults(results: TotalResult, verbose: boolean = false, showCosts: boolean = false): void {
  console.log(chalk.bold.blue('\nMulti-Model Token Analysis\n'));

  if (results.fileCount === 0) {
    console.log(chalk.yellow('No files found to process.'));
    return;
  }

  if (results.modelBreakdown) {
    // Show breakdown for each file if verbose
    if (verbose && results.files.length > 0) {
      results.files.forEach((file, fileIndex) => {
        const shortPath = file.file.length > 60 ? '...' + file.file.slice(-57) : file.file;
        console.log(chalk.bold.yellow(`${shortPath}`));

        if (file.modelBreakdown) {
          file.modelBreakdown.forEach((model, modelIndex) => {
            const isLast = modelIndex === file.modelBreakdown!.length - 1;
            const prefix = isLast ? '└──' : '├──';
            const costDisplay = showCosts ? ` (${chalk.green('$' + model.cost.toFixed(4))})` : '';
            console.log(
              `  ${prefix} ${chalk.cyan(model.model)} (${model.context}): ${chalk.bold(formatNumber(model.tokens))} tokens${costDisplay}`
            );
          });
        }
        console.log('');
      });
    } else {
      // Show summary for all files combined
      console.log(chalk.bold('Model Comparison (across all files):'));
      console.log('─'.repeat(60));

      results.modelBreakdown.forEach((model, index) => {
        const isLast = index === results.modelBreakdown!.length - 1;
        const prefix = isLast ? '└──' : '├──';
        const costDisplay = showCosts ? ` ${chalk.green(('$' + model.cost.toFixed(4)).padStart(8))}` : '';
        console.log(
          `${prefix} ${chalk.cyan(model.model.padEnd(18))} ${chalk.bold(formatNumber(model.tokens).padStart(8))} tokens${costDisplay}`
        );
      });
      console.log('');
    }
  }

  // Summary statistics
  console.log(chalk.bold('Summary:'));
  console.log(`  Files Processed: ${chalk.bold(results.fileCount.toString())}`);
  console.log(`  Total Characters: ${chalk.bold(formatNumber(results.totalCharacters))}`);
  console.log(`  Total Lines: ${chalk.bold(formatNumber(results.totalLines))}\n`);

  // Best value recommendations
  if (results.modelBreakdown) {
    console.log(chalk.bold('Recommendations:'));
    console.log(`  Highest Token Count: ${chalk.blue(results.modelBreakdown.reduce((prev, curr) => prev.tokens > curr.tokens ? prev : curr).model)} (${formatNumber(results.modelBreakdown.reduce((prev, curr) => prev.tokens > curr.tokens ? prev : curr).tokens)} tokens)`);

    if (showCosts) {
      const cheapest = results.modelBreakdown.reduce((prev, curr) =>
        prev.cost < curr.cost ? prev : curr
      );
      console.log(`  Most Cost-Effective: ${chalk.green(cheapest.model)} ($${cheapest.cost.toFixed(4)})`);
    }
    console.log('');
  }
}

export async function main(): Promise<void> {
  const program = new Command();

  program
    .name('tc')
    .description('Count tokens in files using OpenAI\'s tiktoken')
    .version('1.1.0')
    .argument('[patterns...]', 'file patterns to process (default: *.{js,ts,py,md,txt})')
    .option('-v, --verbose', 'show detailed file-by-file results')
    .option('-a, --all-models', 'show token counts for all supported models')
    .option('-c, --cost', 'show API cost estimates')
    .option('-m, --model <model>', 'model to use for tokenization', 'gpt-3.5-turbo')
    .option('-e, --exclude <patterns>', 'patterns to exclude (comma-separated)')
    .action(async (patterns: string[], options) => {
      // Default patterns if none provided
      if (patterns.length === 0) {
        patterns = ['**/*.{js,jsx,ts,tsx,py,java,cpp,c,cs,php,rb,go,rs,swift,kt,scala,clj,hs,ml,fs,elm,dart,lua,r,sh,bash,zsh,fish,ps1,sql,html,htm,xml,css,scss,sass,less,json,yaml,yml,toml,ini,cfg,conf,md,markdown,txt,rst,tex,latex,vue,svelte,astro,log}'];
      }

      // Convert directory paths to glob patterns
      patterns = patterns.map(pattern => {
        const resolvedPath = resolve(pattern);
        if (existsSync(resolvedPath) && statSync(resolvedPath).isDirectory()) {
          // If it's a directory, add /**/* to search all files recursively
          return `${pattern.endsWith('/') ? pattern : pattern + '/'}**/*`;
        }
        return pattern;
      });

      // Handle exclude patterns
      if (options.exclude) {
        const excludePatterns = options.exclude.split(',').map((p: string) => p.trim());
        patterns = patterns.map((p: string) => `!${p}`).concat(excludePatterns.map((p: string) => `!${p}`));
      }

      try {
        console.log(chalk.blue('Scanning files...'));
        const results = await processFiles(patterns, options.allModels);
        printResults(results, options.verbose, options.allModels, !!options.cost);
      } catch (error) {
        console.error(chalk.red('Error processing files:'), (error as Error).message);
        process.exit(1);
      }
    });

  program.parse();
}

// Export for testing
export {
  countTokens,
  formatNumber,
  processFiles,
  SUPPORTED_EXTENSIONS,
  SUPPORTED_MODELS,
  countTokensForAllModels,
  calculateCost
};