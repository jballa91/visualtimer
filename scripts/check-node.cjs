const [ major, minor ] = process.versions.node.split(".").map(Number);

const supported = major > 18 || (major === 18 && minor >= 18);

if (!supported) {
  console.error("\nUnsupported Node.js version detected.");
  console.error(`Current: ${process.versions.node}`);
  console.error("Required: >= 18.18.0 (Node 20 LTS recommended)\n");
  console.error("Quick fix with nvm:");
  console.error("  nvm install 20");
  console.error("  nvm use 20");
  console.error("  npm install\n");
  process.exit(1);
}