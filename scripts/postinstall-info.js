/* Postinstall terminal guide for optional add-ons */
import { existsSync, readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const hasBuild = existsSync(new URL('../dist/index.html', import.meta.url));

const lines = [
  '',
  '====================================================================',
  `  Teacher Space v${version} - Installed!`,
  '====================================================================',
  '',
  'Start the workspace:',
  hasBuild ? '  npm start' : '  npm run build && npm start',
  '  Open http://localhost:5288/',
  '',
  'Optional Add-ons (Ask the user before installing):',
  '  - Ollama (Optional - Local AI, free & offline):',
  '      Install from https://ollama.com/ (e.g. ollama pull qwen2.5:7b)',
  '      Teacher Space auto-starts Ollama when installed locally.',
  '  - LibreOffice (Optional - Office Docs):',
  '      Install from https://www.libreoffice.org/ for .doc/.pptx rendering.',
  '  - Chrome / Edge (Optional - Word PDF Export):',
  '      Used automatically for crisp A4 PDF export from Word Editor.',
  '  - Built-in Mail (IMAP / SMTP):',
  '      Ready because npm install already installed imapflow/nodemailer.',
  '====================================================================',
  ''
];

console.log(lines.join('\n'));
