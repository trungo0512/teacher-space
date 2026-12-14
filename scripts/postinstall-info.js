/* Postinstall terminal guide for optional add-ons */
const lines = [
  '',
  '====================================================================',
  '  Teacher Space v2.0.0 - Installed!',
  '====================================================================',
  '',
  'Start the workspace:',
  '  npm start   (or double-click Start-Windows.bat / Start-Mac.command)',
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
