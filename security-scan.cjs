const fs = require("fs");
const path = require("path");

const IGNORE_DIRS = ["node_modules", ".next", "dist", "build", "attached_assets"];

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

let criticalFinds = 0;
let warnings = 0;
let filesScanned = 0;

function scanDir(dir) {
  try {
    fs.readdirSync(dir).forEach(file => {
      const filepath = path.join(dir, file);
      let stat;
      
      try {
        stat = fs.statSync(filepath);
      } catch (e) {
        return; // Skip files we can't read
      }

      if (stat.isDirectory() && !IGNORE_DIRS.includes(file)) {
        scanDir(filepath);
      } else if (stat.isFile()) {
        // Skip binary files and large files
        const skipExtensions = [".png", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".ttf", ".eot", ".mp4", ".mp3", ".pdf"];
        if (skipExtensions.some(ext => filepath.toLowerCase().endsWith(ext)) || stat.size > 1024 * 1024) {
          return;
        }
        
        try {
          filesScanned++;
          const content = fs.readFileSync(filepath, "utf8");
          const lines = content.split("\n");

          lines.forEach((line, idx) => {
            PATTERNS.forEach(pattern => {
              if (pattern.regex.test(line)) {
                criticalFinds++;
                console.log(`❌ [CRITICAL: ${pattern.name}] ${filepath}:${idx + 1}`);
                console.log(`    → ${line.trim().slice(0, 120)}`);
              }
            });
          });

          if (filepath.endsWith(".env")) {
            warnings++;
            console.log(`⚠️  Found .env file: ${filepath} (should not be committed)`);
          }
        } catch (e) {
          // Skip files that can't be read as UTF-8
        }
      }
    });
  } catch (e) {
    // Skip directories we can't read
  }
}

// Run scan
console.log("🔍 Starting security scan...\n");
scanDir(".");
console.log("\n📊 Summary:");
console.log(`   Files scanned: ${filesScanned}`);
console.log(`   Critical issues: ${criticalFinds}`);
console.log(`   Warnings: ${warnings}`);

if (criticalFinds > 0) {
  console.log("\n🚨 Deployment blocked due to critical security issues!");
  process.exit(1);
} else {
  console.log("\n✅ No critical issues found. Safe to deploy.");
}