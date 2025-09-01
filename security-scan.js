import fs from "fs";
import path from "path";

// Ignore these dirs (no need to scan build output or dependencies)
const IGNORE_DIRS = ["node_modules", ".next", "dist", "build"];

// Skip binary/large files
const SKIP_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".ttf", ".eot"];
const MAX_FILE_SIZE = 1024 * 1024; // 1MB limit

// Common API key / secret patterns
const PATTERNS = [
  { name: "OpenAI Key", regex: /sk-[a-zA-Z0-9]{20,}/ },
  { name: "Google API Key", regex: /AIza[0-9A-Za-z\-_]{35}/ },
  { name: "Supabase Key", regex: /supabase_[a-zA-Z0-9]{10,}/ },
  { name: "Postgres URL", regex: /postgres:\/\/.*@/ },
  { name: "JWT", regex: /[A-Za-z0-9-_]{30,}\.[A-Za-z0-9-_]{30,}\.[A-Za-z0-9-_]{10,}/ },
  { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/ },
  { name: "Stripe Secret Key", regex: /sk_(test|live)_[0-9a-zA-Z]{20,}/ },
  { name: "GitHub Token", regex: /ghp_[0-9A-Za-z]{36}/ }
];

// Track scan results
let scanResults = {
  filesScanned: 0,
  secretsFound: 0,
  envFilesFound: 0,
  issues: []
};

// Scan function
function scanDir(dir) {
  fs.readdirSync(dir).forEach(file => {
    const filepath = path.join(dir, file);
    const stat = fs.statSync(filepath);

    if (stat.isDirectory() && !IGNORE_DIRS.includes(file)) {
      scanDir(filepath);
    } else if (stat.isFile()) {
      // Skip binary files and large files
      if (SKIP_EXTENSIONS.some(ext => filepath.toLowerCase().endsWith(ext)) || stat.size > MAX_FILE_SIZE) {
        return;
      }

      scanResults.filesScanned++;

      try {
        const content = fs.readFileSync(filepath, "utf8");
        const lines = content.split("\n");

        lines.forEach((line, idx) => {
          PATTERNS.forEach(pattern => {
            if (pattern.regex.test(line)) {
              console.log(`⚠️  [${pattern.name}] in ${filepath}:${idx + 1}`);
              console.log(`    → ${line.trim().slice(0, 120)}`);
              scanResults.secretsFound++;
              scanResults.issues.push({
                type: pattern.name,
                file: filepath,
                line: idx + 1
              });
            }
          });
        });

        if (filepath.endsWith(".env")) {
          console.log(`⚠️  Found .env file: ${filepath} (should not be committed)`);
          scanResults.envFilesFound++;
          scanResults.issues.push({
            type: ".env file",
            file: filepath,
            line: "N/A"
          });
        }
      } catch (e) {
        // Skip files that can't be read as UTF-8
      }
    }
  });
}

// Run scan
console.log("🔍 Starting security scan...\n");
scanDir(".");

// Print summary
console.log("\n" + "=".repeat(50));
console.log("📊 SECURITY SCAN SUMMARY");
console.log("=".repeat(50));
console.log(`Files scanned: ${scanResults.filesScanned}`);
console.log(`Secrets found: ${scanResults.secretsFound}`);
console.log(`.env files found: ${scanResults.envFilesFound}`);
console.log(`Total issues: ${scanResults.issues.length}`);

if (scanResults.issues.length === 0) {
  console.log("\n✅ No security issues found!");
} else {
  console.log(`\n⚠️  ${scanResults.issues.length} security issues found - review before deployment!`);
}

console.log("\n✅ Scan complete!");