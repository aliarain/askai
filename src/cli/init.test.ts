import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CLI = path.resolve('dist/cli.js');

describe('init without a terminal', () => {
  let cwd: string;
  const init = (...args: string[]) =>
    spawnSync(process.execPath, [CLI, 'init', ...args], { cwd, encoding: 'utf8', input: '' });

  beforeAll(() => {
    execFileSync('npm', ['run', 'build'], { stdio: 'pipe' });
  }, 120_000);
  beforeEach(() => {
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'askai-init-'));
  });
  afterEach(() => {
    fs.rmSync(cwd, { recursive: true, force: true });
  });

  it('writes the files with no flags at all', () => {
    expect(init().status).toBe(0);
    expect(fs.readdirSync(path.join(cwd, 'components/ask-ai')).sort()).toEqual([
      'AskAiButton.tsx',
      'AskAiLink.tsx',
      'core.ts',
    ]);
  });

  it('honours the flags', () => {
    expect(init('--services', 'claude,grok', '--goal', 'Review', '--dir', 'x').status).toBe(0);
    const button = fs.readFileSync(path.join(cwd, 'x/AskAiButton.tsx'), 'utf8');
    expect(button).toContain('["claude","grok"]');
    expect(button).toContain('"Review"');
  });

  it('fails loudly on an unsupported destination', () => {
    const result = init('--services', 'gemini');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('gemini');
    expect(fs.readdirSync(cwd)).toEqual([]);
  });

  it('does not overwrite edited files unless forced', () => {
    init();
    const button = path.join(cwd, 'components/ask-ai/AskAiButton.tsx');
    fs.writeFileSync(button, 'edited');
    expect(init().status).toBe(1);
    expect(fs.readFileSync(button, 'utf8')).toBe('edited');
    expect(init('--force').status).toBe(0);
    expect(fs.readFileSync(button, 'utf8')).not.toBe('edited');
  });
});
