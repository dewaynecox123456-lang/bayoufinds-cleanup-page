import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const pagePath = join(root, 'pages/windows-cleanup-tool/index.html');
const componentNames = ['navbar', 'hero', 'features', 'screenshots', 'faq', 'software', 'support', 'social', 'footer'];
const featureData = [
  ['✓', 'Safe Preview Mode', 'Scan first and review every cleanup category before making changes.', 'Review before removal'],
  ['✦', 'Temporary File Cleanup', 'Target common temporary Windows files and routine system clutter.', 'Focused cleanup targets'],
  ['◎', 'Browser Cache Cleanup', 'Clear selected browser cache and temporary internet files.', 'Preserves saved logins'],
  ['↓', 'Recover Disk Space', 'Reclaim storage from files that accumulate during everyday use.', 'Clear space estimates'],
  ['≡', 'Cleanup Reports', 'See a concise summary of what was removed after every cleanup.', 'Transparent results'],
  ['◇', 'Simple Activation', 'Use a local license file to unlock the full cleanup workflow.', 'One-time purchase'],
];

await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'pages/windows-cleanup-tool'), { recursive: true });

let page = await readFile(pagePath, 'utf8');
for (const name of componentNames) {
  let component = await readFile(join(root, `components/${name}.html`), 'utf8');
  if (name === 'features') {
    const cards = featureData.map(([icon, title, description, detail]) =>
      `<article class="reveal"><span class="feature-icon" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${description}</p><small>${detail}</small></article>`
    ).join('');
    component = component.replace('<div class="grid features" data-feature-grid></div>', `<div class="grid features">${cards}</div>`);
  }
  page = page.replace(`<div data-component="${name}"></div>`, component.trim());
}

await writeFile(join(output, 'pages/windows-cleanup-tool/index.html'), page);
await cp(join(root, 'index.html'), join(output, 'index.html'));
await cp(join(root, 'styles.css'), join(output, 'styles.css'));
await cp(join(root, 'script.js'), join(output, 'script.js'));
await cp(join(root, 'assets'), join(output, 'assets'), { recursive: true });
console.log('Built static site in dist/');
