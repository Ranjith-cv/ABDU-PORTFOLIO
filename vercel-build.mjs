import { cpSync, mkdirSync, copyFileSync } from 'node:fs';

// Only publish client assets. PHP source stays in the serverless functions.
mkdirSync('public', { recursive: true });
cpSync('assets', 'public/assets', {
  recursive: true,
  filter: path => !path.includes('.') || /\.(css|js|webp|json|txt)$/.test(path) || path.endsWith('orbit.jpg')
});
copyFileSync('resume.pdf', 'public/resume.pdf');
