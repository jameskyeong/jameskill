import fs from 'node:fs';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const manifestPath = '.claude-plugin/marketplace.json';
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

manifest.metadata ??= {};
manifest.metadata.version = pkg.version;
for (const plugin of manifest.plugins) {
  plugin.version = pkg.version;
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Synced ${manifestPath} → ${pkg.version}`);

// Codex reads the portable root manifest.
const pluginPath = 'plugin.json';
const plugin = JSON.parse(fs.readFileSync(pluginPath, 'utf8'));
plugin.version = pkg.version;
fs.writeFileSync(pluginPath, JSON.stringify(plugin, null, 2) + '\n');
console.log(`Synced ${pluginPath} → ${pkg.version}`);
