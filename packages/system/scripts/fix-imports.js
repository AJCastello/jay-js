#!/usr/bin/env node
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';

async function* getFiles(dir) {
  const dirents = await readdir(dir, { withFileTypes: true });
  for (const dirent of dirents) {
    const res = join(dir, dirent.name);
    if (dirent.isDirectory()) {
      yield* getFiles(res);
    } else if (dirent.isFile() && dirent.name.endsWith('.js')) {
      yield res;
    }
  }
}

async function isDirectory(path) {
  try {
    const stats = await stat(path);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

async function hasIndexFile(dirPath) {
  try {
    const indexPath = join(dirPath, 'index.js');
    const stats = await stat(indexPath);
    return stats.isFile();
  } catch {
    return false;
  }
}

async function fixImportPath(currentFilePath, importPath) {
  // Already has extension
  if (importPath.endsWith('.js') || importPath.endsWith('.json')) {
    return importPath;
  }

  // Resolve the absolute path based on the current file
  const currentDir = dirname(currentFilePath);
  const absolutePath = resolve(currentDir, importPath);

  // Check if it's a directory with index.js
  if (await isDirectory(absolutePath)) {
    if (await hasIndexFile(absolutePath)) {
      return `${importPath}/index.js`;
    }
  }

  // Otherwise, assume it's a file and add .js
  return `${importPath}.js`;
}

async function fixImports() {
  const distDir = join(process.cwd(), 'dist');
  const files = [];

  // Collect all files first
  for await (const file of getFiles(distDir)) {
    files.push(file);
  }

  // Process each file
  for (const file of files) {
    let content = await readFile(file, 'utf-8');
    let modified = false;
    const replacements = [];

    // Find all imports/exports with relative paths
    const importRegex = /from\s+(['"])(\.[^'"]+?)(['"])/g;
    let match;

    while ((match = importRegex.exec(content)) !== null) {
      const [fullMatch, quote1, path, quote2] = match;
      const fixedPath = await fixImportPath(file, path);

      if (fixedPath !== path) {
        replacements.push({
          original: fullMatch,
          replacement: `from ${quote1}${fixedPath}${quote2}`,
          index: match.index
        });
        modified = true;
      }
    }

    // Apply replacements in reverse order to maintain correct indices
    if (modified) {
      replacements.reverse();
      for (const { original, replacement, index } of replacements) {
        content = content.substring(0, index) + content.substring(index).replace(original, replacement);
      }

      await writeFile(file, content, 'utf-8');
      console.log(`Fixed imports in: ${file.replace(distDir, 'dist')}`);
    }
  }

  console.log('✓ Import paths fixed');
}

fixImports().catch(console.error);
