/**
 * Code Protection Script for Mira Production Build
 * This script obfuscates sensitive parts of the Mira codebase
 */

import JavaScriptObfuscator from 'javascript-obfuscator';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Obfuscation settings - high security for production
const obfuscationOptions = {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 1,
  numbersToExpressions: true,
  simplify: true,
  stringArrayShuffle: true,
  splitStrings: true,
  stringArrayThreshold: 1
};

// Files to protect
const filesToObfuscate = [
  'dist/public/assets/index-*.js',
  'dist/index.js'
];

console.log('🔒 Starting Mira code protection...');

// Function to obfuscate a file
function obfuscateFile(filePath) {
  try {
    const code = fs.readFileSync(filePath, 'utf8');
    const result = JavaScriptObfuscator.obfuscate(code, obfuscationOptions);
    
    // Write obfuscated code back
    fs.writeFileSync(filePath, result.getObfuscatedCode());
    console.log(`✅ Protected: ${filePath}`);
  } catch (error) {
    console.error(`❌ Error obfuscating ${filePath}:`, error.message);
  }
}

// Find and obfuscate files
const distDir = path.resolve(__dirname, '../../dist');
if (fs.existsSync(distDir)) {
  // Find all JS files in dist
  const findJSFiles = (dir) => {
    const files = [];
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
      const fullPath = path.join(dir, item);
      if (fs.statSync(fullPath).isDirectory()) {
        files.push(...findJSFiles(fullPath));
      } else if (item.endsWith('.js') && !item.includes('.min.')) {
        files.push(fullPath);
      }
    });
    
    return files;
  };
  
  const jsFiles = findJSFiles(distDir);
  jsFiles.forEach(obfuscateFile);
  
  console.log(`🔐 Code protection complete! Protected ${jsFiles.length} files.`);
} else {
  console.error('❌ Dist directory not found. Run npm run build first.');
}