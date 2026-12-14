import { spawnSync } from 'node:child_process';
import path from 'node:path';

export interface TestRunnerConfig {
  outputDir: string;
}

/** Runs Jest's executable tests; it never invents or changes test outcomes. */
export class TestRunner {
  private readonly config: TestRunnerConfig;

  constructor(config: Partial<TestRunnerConfig> = {}) {
    this.config = { outputDir: config.outputDir || './test-reports' };
  }

  async runAll(): Promise<string> {
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const result = spawnSync(npm, ['run', 'test:all'], {
      cwd: process.cwd(),
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    if (result.error) throw result.error;
    if (result.status !== 0) {
      throw new Error(`Jest exited with status ${result.status ?? 'unknown'}`);
    }

    return path.resolve(this.config.outputDir, 'jest-results.xlsx');
  }
}

export async function runFullTestSuite(): Promise<string> {
  return new TestRunner().runAll();
}
