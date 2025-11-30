#!/usr/bin/env node

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const args = process.argv.slice(2);
const projectName = args[0];

if (!projectName) {
  console.error('❌ Please specify a project name:');
  console.log('  bun x create-rxjs-solid-template my-app');
  process.exit(1);
}

if (!/^[a-z0-9-_]+$/i.test(projectName)) {
  console.error(
    '❌ Project name can only contain letters, numbers, dashes, and underscores'
  );
  process.exit(1);
}

const targetDir = path.resolve(process.cwd(), projectName);

if (fs.existsSync(targetDir)) {
  console.error(`❌ Directory "${projectName}" already exists`);
  process.exit(1);
}

console.log(`\n📦 Creating ${projectName}...\n`);

const templateDir = path.resolve(__dirname, '../template');

function copyDirectory(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      let content = fs.readFileSync(srcPath, 'utf-8');

      if (entry.name === 'package.json.template') {
        content = content.replace(/\{\{PROJECT_NAME\}\}/g, projectName);
        fs.writeFileSync(
          path.join(dest, 'package.json'),
          content,
          'utf-8'
        );
      } else {
        content = content.replace(/\{\{PROJECT_NAME\}\}/g, projectName);
        fs.writeFileSync(destPath, content, 'utf-8');
      }
    }
  }
}

try {
  copyDirectory(templateDir, targetDir);

  console.log('✅ Project created successfully!\n');
  console.log('Next steps:\n');
  console.log(`  cd ${projectName}`);
  console.log('  bun install');
  console.log('  bun x husky init');
  console.log('  git init');
  console.log('  bun dev\n');
  console.log('Enjoy! 🚀\n');
} catch (error) {
  console.error('❌ Error creating project:', error);
  process.exit(1);
}

