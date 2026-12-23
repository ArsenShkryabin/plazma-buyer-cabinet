import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const rootDir = resolve(process.cwd());
const distDir = join(rootDir, 'dist');

if (!existsSync(distDir)) {
  console.error('Error: dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

const remoteUrl = execSync('git remote get-url origin', { cwd: rootDir })
  .toString()
  .trim();
const userName = execSync('git config user.name', { cwd: rootDir })
  .toString()
  .trim();
const userEmail = execSync('git config user.email', { cwd: rootDir })
  .toString()
  .trim();

const tempDir = mkdtempSync(join(tmpdir(), 'gh-pages-deploy-'));

try {
  cpSync(distDir, tempDir, { recursive: true });
  // Отключаем обработку Jekyll на GitHub Pages
  writeFileSync(join(tempDir, '.nojekyll'), '');

  execSync('git init -b gh-pages', { cwd: tempDir, stdio: 'inherit' });
  execSync(`git config user.name "${userName}"`, { cwd: tempDir });
  execSync(`git config user.email "${userEmail}"`, { cwd: tempDir });
  execSync('git add -A', { cwd: tempDir, stdio: 'inherit' });
  execSync('git commit -m "chore(deploy): publish production bundle to GitHub Pages"', {
    cwd: tempDir,
    stdio: 'inherit',
  });
  execSync(`git remote add origin "${remoteUrl}"`, { cwd: tempDir });
  execSync('git push -f origin gh-pages', { cwd: tempDir, stdio: 'inherit' });

  console.log('\nSuccessfully deployed dist/ to branch gh-pages!');
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
