import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';
const MANIFEST_FILENAME = 'G01_NEW_REPOSITORY_SEED_BUNDLE_v1.0.0.zip.sha256';
const MANIFEST_PATH = path.join(__dirname, MANIFEST_FILENAME);
const PUBLIC_DIR = __dirname;
const RELEASE_DIR = __dirname;
const ALLOWED_RELEASE_FILES = new Set([
  'Local_Voice_G01_Design_Foundation_v1.1.5.zip',
  'Local_Voice_G01_Design_Foundation_v1.1.5.zip.sha256',
  'G01_FINAL_CORRECTION_EXECUTION_REPORT_v1.1.5.md',
  'G01_FINAL_CORRECTION_CHANGED_FILES_REGISTER_v1.1.5.json',
  'G01_FINAL_CORRECTION_RAW_EVIDENCE_v1.1.5.zip',
  'G01_FINAL_CORRECTION_RAW_EVIDENCE_v1.1.5.zip.sha256',
  'Local_Voice_G01_Design_Foundation_v1.1.4.zip',
  'Local_Voice_G01_Design_Foundation_v1.1.4.zip.sha256',
  'G01_FIVE_STEP_BATCH_EXECUTION_REPORT_v1.1.1.md',
  'G01_FIVE_STEP_BATCH_CHANGED_FILES_REGISTER_v1.1.1.json',
  'G01_BATCH_EXECUTION_EVIDENCE_v1.1.1.zip',
  'G01_BATCH_EXECUTION_EVIDENCE_v1.1.1.zip.sha256',
]);

const SHA256_LINE_PATTERN = /^([a-fA-F0-9]{64})\s+\*?(.+)$/;

async function readManifest() {
  const raw = (await fs.readFile(MANIFEST_PATH, 'utf-8')).trim();
  const firstLine = raw.split(/\r?\n/)[0]?.trim() ?? '';
  const match = SHA256_LINE_PATTERN.exec(firstLine);

  if (!match) {
    return {
      manifestFile: MANIFEST_FILENAME,
      filename: null,
      sha256: null,
      raw,
      bundlePresent: false,
      parseError: 'Manifest file does not match standard SHA-256 checksum format.',
    };
  }

  const sha256 = match[1].toLowerCase();
  const targetFilename = path.basename(match[2].trim());
  const targetPath = path.join(__dirname, targetFilename);

  let bundlePresent = false;
  try {
    await fs.access(targetPath);
    bundlePresent = true;
  } catch {
    bundlePresent = false;
  }

  return {
    manifestFile: MANIFEST_FILENAME,
    filename: targetFilename,
    sha256,
    raw,
    bundlePresent,
    parseError: null,
  };
}

const app = express();

app.disable('x-powered-by');

app.get('/api/manifest', async (_req, res) => {
  try {
    const manifest = await readManifest();
    res.json(manifest);
  } catch (err) {
    res.status(500).json({
      error: 'Unable to read checksum manifest file.',
      manifestFile: MANIFEST_FILENAME,
    });
  }
});

app.get('/api/submission', async (_req, res) => {
  try {
    const raw = await fs.readFile(path.join(RELEASE_DIR, 'SUBMISSION_SUMMARY.json'), 'utf-8');
    res.json(JSON.parse(raw));
  } catch {
    res.status(404).json({ error: 'Submission summary not available.' });
  }
});

app.get('/release/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename);
  if (!ALLOWED_RELEASE_FILES.has(safeName)) {
    return res.status(404).json({ error: 'File not found' });
  }
  const filePath = path.join(RELEASE_DIR, safeName);
  return res.download(filePath, safeName);
});

app.get('/G01_NEW_REPOSITORY_SEED_BUNDLE_v1.0.0.zip.sha256', async (_req, res) => {
  try {
    const content = await fs.readFile(MANIFEST_PATH, 'utf-8');
    res.type('text/plain; charset=utf-8').send(content);
  } catch {
    res.status(404).type('text/plain; charset=utf-8').send('Manifest file not found.');
  }
});

app.get('/', (_req, res) => {
  return res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  return res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
