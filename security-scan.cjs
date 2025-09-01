const fs = require("fs");
const path = require("path");

// Ignore these dirs (no need to scan build output or dependencies)
const IGNORE_DIRS = ["node_modules", ".next", "dist", "build", ".cache", ".git"];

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

      try {
        const content = fs.readFileSync(filepath, "utf8");
        const lines = content.split("\n");

        lines.forEach((line, idx) => {
          PATTERNS.forEach(pattern => {
            if (pattern.regex.test(line)) {
              console.log(`⚠️  [${pattern.name}] in ${filepath}:${idx + 1}`);
              console.log(`    → ${line.trim().slice(0, 120)}`);
            }
          });
        });

        if (filepath.endsWith(".env")) {
          console.log(`⚠️  Found .env file: ${filepath} (should not be committed)`);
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
console.log("\n✅ Scan complete!");