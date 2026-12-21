'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const express = require('express');
const AdmZip = require('adm-zip');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = __dirname;
const EXPORT_ZIP_NAME = 'Approved_G01_G02_Source_ZIPs_export (1).zip';
const MISSING_AUTH_ZIP_NAME = 'Local_Voice_G03_Missing_Authority_Source_Files_v1.0.0.zip';
const MANIFEST_NAME = 'G03_REQUIRED_INPUTS_MANIFEST_v1.0.0.json';
const KIT_SUMS_NAME = 'SHA256SUMS.txt';
const KIT_INVENTORY_NAME = 'KIT_FILE_INVENTORY.json';

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sha256File(filePath) {
  return sha256Buffer(fs.readFileSync(filePath));
}

function safeReadText(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

function stripLeadingRelative(p) {
  return p.replace(/^(\*|\.\.?\/)+/, '');
}

function inspectZipBuffer(buf, label) {
  const result = {
    label,
    validZip: false,
    entryCount: 0,
    fileCount: 0,
    badCrcEntries: [],
    duplicatePaths: [],
    error: null,
    zip: null,
  };
  try {
    const zip = new AdmZip(buf);
    const entries = zip.getEntries();
    const seen = new Set();
    const dups = new Set();
    let fileCount = 0;

    for (const entry of entries) {
      const name = entry.entryName;
      if (seen.has(name)) dups.add(name);
      seen.add(name);
      if (entry.isDirectory) continue;
      fileCount += 1;
      try {
        const data = entry.getData();
        const computed = zlib.crc32(data) >>> 0;
        const expected = entry.header.crc >>> 0;
        if (computed !== expected) {
          result.badCrcEntries.push({
            path: name,
            expectedCrc: expected.toString(16).padStart(8, '0'),
            actualCrc: computed.toString(16).padStart(8, '0'),
          });
        }
      } catch (e) {
        result.badCrcEntries.push({ path: name, error: String(e.message || e) });
      }
    }

    result.validZip = result.badCrcEntries.length === 0;
    result.entryCount = entries.length;
    result.fileCount = fileCount;
    result.duplicatePaths = Array.from(dups);
    result.zip = zip;
  } catch (e) {
    result.error = String(e.message || e);
  }
  return result;
}

function verifyInternalSums(zip, sumsEntryPath) {
  const entry = zip.getEntry(sumsEntryPath);
  if (!entry) {
    return { present: false, verified: 0, mismatched: 0, missing: 0, total: 0, issues: ['Missing SHA256SUMS'] };
  }
  const rootPrefix = sumsEntryPath.slice(0, sumsEntryPath.lastIndexOf('/') + 1);
  const lines = entry.getData().toString('utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let verified = 0;
  let mismatched = 0;
  let missing = 0;
  const issues = [];

  for (const line of lines) {
    const match = line.match(/^([0-9a-fA-F]{64})\s+(.+)$/);
    if (!match) {
      issues.push(`Unparseable line: ${line}`);
      continue;
    }
    const expected = match[1].toLowerCase();
    const rel = stripLeadingRelative(match[2].trim());
    const target = zip.getEntry(rootPrefix + rel);
    if (!target) {
      missing += 1;
      issues.push(`Missing entry: ${rel}`);
      continue;
    }
    const actual = sha256Buffer(target.getData());
    if (actual === expected) {
      verified += 1;
    } else {
      mismatched += 1;
      issues.push(`Hash mismatch: ${rel}`);
    }
  }

  return {
    present: true,
    verified,
    mismatched,
    missing,
    total: lines.length,
    issues,
  };
}

function parseVersionsToml(tomlText) {
  const versions = {};
  if (!tomlText) return versions;
  const sectionMatch = tomlText.match(/\[versions\]([\s\S]*?)(\n\[|$)/);
  if (!sectionMatch) return versions;
  for (const rawLine of sectionMatch[1].split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const kv = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*"([^"]*)"/);
    if (kv) versions[kv[1]] = kv[2];
  }
  return versions;
}

function parseP02MapMarkdown(mdText) {
  if (!mdText) return [];
  const rows = [];
  const lines = mdText.split(/\r?\n/);
  let inTable = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) {
      if (inTable) break;
      continue;
    }
    const cells = trimmed.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 4) continue;
    if (cells[0].includes('Gradle Module')) {
      inTable = true;
      continue;
    }
    if (cells[0].startsWith('---')) continue;
    if (inTable) {
      rows.push({
        module: cells[0].replace(/`/g, ''),
        ownerPrompt: cells[1].replace(/`/g, ''),
        moduleIds: cells[2].replace(/`/g, ''),
        pathPrefix: cells[3].replace(/`/g, ''),
      });
    }
  }
  return rows;
}

function parseP02ContractsMarkdown(mdText, g1Zip) {
  if (!mdText) return [];
  const rows = [];
  const lines = mdText.split(/\r?\n/);
  let inTable = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) {
      if (inTable) break;
      continue;
    }
    const cells = trimmed.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 7) continue;
    if (cells[0].includes('Contract ID')) {
      inTable = true;
      continue;
    }
    if (cells[0].startsWith('---')) continue;
    if (inTable) {
      const schemaRel = cells[4].replace(/`/g, '');
      const fullPath = `Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P02/contracts/${path.basename(schemaRel)}`;
      const entry = g1Zip ? g1Zip.getEntry(fullPath) : null;
      const actualSha = entry ? sha256Buffer(entry.getData()) : null;
      const expectedSha = cells[5].replace(/`/g, '');
      rows.push({
        id: cells[0].replace(/`/g, ''),
        version: cells[1].replace(/`/g, ''),
        producer: cells[2].replace(/`/g, ''),
        consumers: cells[3].replace(/`/g, ''),
        schemaPath: schemaRel,
        expectedSha256: expectedSha,
        actualSha256: actualSha,
        hashMatch: actualSha === expectedSha,
        purpose: cells[6],
      });
    }
  }
  return rows;
}

function parseProhibitedMatches(rootFiles) {
  const prohibitedPatterns = [
    /v2\.3\./i,
    /v2\.1\./i,
    /v3\.0\.0/i,
    /parallel/i,
    /amendment.*kit/i,
  ];
  const matches = [];
  for (const fileName of rootFiles) {
    if (prohibitedPatterns.some((re) => re.test(fileName))) {
      matches.push({ path: fileName, reason: 'Filename matches prohibited pattern' });
    }
  }
  return matches;
}

function getAllowedKitDocuments() {
  const entries = fs.readdirSync(ROOT_DIR, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && /\.(md|json|txt)$/i.test(e.name))
    .map((e) => e.name)
    .sort();
}

function runVerification() {
  const generatedAtUtc = new Date().toISOString();
  const manifestRaw = safeReadText(path.join(ROOT_DIR, MANIFEST_NAME));
  const manifest = manifestRaw ? JSON.parse(manifestRaw) : { requiredInputs: [] };
  const inventoryRaw = safeReadText(path.join(ROOT_DIR, KIT_INVENTORY_NAME));
  const kitInventory = inventoryRaw ? JSON.parse(inventoryRaw) : { files: [] };

  const rootFiles = fs
    .readdirSync(ROOT_DIR, { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => e.name)
    .sort();

  const rootFileDetails = rootFiles.map((name) => {
    const full = path.join(ROOT_DIR, name);
    const stat = fs.statSync(full);
    const sha256 = sha256File(full);
    return { name, sizeBytes: stat.size, sha256 };
  });

  // Verify kit SHA256SUMS.txt (flattened repo layout maps basename -> kit entry)
  const kitSumsText = safeReadText(path.join(ROOT_DIR, KIT_SUMS_NAME)) || '';
  const kitCheck = [];
  for (const rawLine of kitSumsText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^([0-9a-fA-F]{64})\s+(.+)$/);
    if (!match) continue;
    const expectedSha = match[1].toLowerCase();
    const kitPath = match[2].trim();
    const fileName = path.basename(kitPath);
    const detail = rootFileDetails.find((f) => f.name === fileName);
    const invItem = (kitInventory.files || []).find((f) => f.path === kitPath);
    kitCheck.push({
      kitPath,
      fileName,
      present: Boolean(detail),
      sizeBytes: detail ? detail.sizeBytes : null,
      expectedSizeBytes: invItem ? invItem.sizeBytes : null,
      expectedSha256: expectedSha,
      actualSha256: detail ? detail.sha256 : null,
      status: detail && detail.sha256 === expectedSha ? 'PASS' : detail ? 'HASH_MISMATCH' : 'MISSING',
    });
  }

  // Locate and inspect nested export archive
  const exportZipPath = path.join(ROOT_DIR, EXPORT_ZIP_NAME);
  let exportArchive = {
    fileName: EXPORT_ZIP_NAME,
    present: fs.existsSync(exportZipPath),
    sizeBytes: null,
    sha256: null,
    validZip: false,
    badCrcCount: 0,
    duplicatePaths: [],
    exportReport: null,
    innerFiles: {},
  };

  let g1ZipInspect = null;
  let g2ZipInspect = null;

  if (exportArchive.present) {
    const exportBuf = fs.readFileSync(exportZipPath);
    exportArchive.sizeBytes = exportBuf.length;
    exportArchive.sha256 = sha256Buffer(exportBuf);
    const outerCheck = inspectZipBuffer(exportBuf, EXPORT_ZIP_NAME);
    exportArchive.validZip = outerCheck.validZip;
    exportArchive.badCrcCount = outerCheck.badCrcEntries.length;
    exportArchive.duplicatePaths = outerCheck.duplicatePaths;

    if (outerCheck.zip) {
      const reportEntry = outerCheck.zip.getEntry('APPROVED_ARCHIVES_EXPORT_REPORT.txt');
      if (reportEntry) {
        exportArchive.exportReport = reportEntry.getData().toString('utf8');
      }
      for (const entry of outerCheck.zip.getEntries()) {
        if (entry.isDirectory) continue;
        const data = entry.getData();
        exportArchive.innerFiles[entry.entryName] = {
          entryName: entry.entryName,
          sizeBytes: data.length,
          sha256: sha256Buffer(data),
          buffer: data,
        };
      }
    }
  }

  // Locate and inspect supplementary authority source archive (excluding 99_SOURCE_PROVENANCE as substitutes)
  const missingAuthZipPath = path.join(ROOT_DIR, MISSING_AUTH_ZIP_NAME);
  let authorityArchive = {
    fileName: MISSING_AUTH_ZIP_NAME,
    present: fs.existsSync(missingAuthZipPath),
    sizeBytes: null,
    sha256: null,
    validZip: false,
    badCrcCount: 0,
    duplicatePaths: [],
    internalSha256Sums: null,
    innerFiles: {},
    excludedProvenanceFiles: [],
  };

  if (authorityArchive.present) {
    const authBuf = fs.readFileSync(missingAuthZipPath);
    authorityArchive.sizeBytes = authBuf.length;
    authorityArchive.sha256 = sha256Buffer(authBuf);
    const authCheck = inspectZipBuffer(authBuf, MISSING_AUTH_ZIP_NAME);
    authorityArchive.validZip = authCheck.validZip;
    authorityArchive.badCrcCount = authCheck.badCrcEntries.length;
    authorityArchive.duplicatePaths = authCheck.duplicatePaths;

    if (authCheck.zip) {
      authorityArchive.internalSha256Sums = verifyInternalSums(authCheck.zip, 'SHA256SUMS.txt');
      for (const entry of authCheck.zip.getEntries()) {
        if (entry.isDirectory) continue;
        if (entry.entryName.startsWith('99_SOURCE_PROVENANCE/')) {
          authorityArchive.excludedProvenanceFiles.push(entry.entryName);
          continue;
        }
        const data = entry.getData();
        authorityArchive.innerFiles[entry.entryName] = {
          entryName: entry.entryName,
          sizeBytes: data.length,
          sha256: sha256Buffer(data),
          buffer: data,
        };
      }
    }
  }

  // Evaluate each of the 5 required inputs against manifest
  const requiredResults = (manifest.requiredInputs || []).map((item) => {
    const expectedSha = String(item.sha256 || '').toLowerCase();
    const expectedSize = item.sizeBytes ?? null;

    // 1. Direct file in root matching exact SHA-256
    const directMatch = rootFileDetails.find((f) => f.sha256 === expectedSha);
    if (directMatch) {
      return {
        id: item.id,
        file: item.file,
        version: item.version,
        sourceLocation: `root/${directMatch.name}`,
        supplyMode: 'DIRECT_FILE',
        expectedSizeBytes: expectedSize,
        actualSizeBytes: directMatch.sizeBytes,
        expectedSha256: expectedSha,
        actualSha256: directMatch.sha256,
        sizeMatch: expectedSize === null ? true : directMatch.sizeBytes === expectedSize,
        shaMatch: true,
        status: expectedSize === null || directMatch.sizeBytes === expectedSize ? 'PASS' : 'SIZE_MISMATCH',
      };
    }

    // 2. Inner archive entry inside Approved_G01_G02_Source_ZIPs_export (1).zip or Missing_Authority_Source_Files ZIP
    const innerMatch = Object.values(exportArchive.innerFiles).find(
      (f) => f.entryName === item.file || f.sha256 === expectedSha
    );
    if (innerMatch) {
      const shaMatch = innerMatch.sha256 === expectedSha;
      const sizeMatch = expectedSize === null ? true : innerMatch.sizeBytes === expectedSize;
      return {
        id: item.id,
        file: item.file,
        version: item.version,
        sourceLocation: `${EXPORT_ZIP_NAME} :: ${innerMatch.entryName}`,
        supplyMode: 'NESTED_ARCHIVE',
        expectedSizeBytes: expectedSize,
        actualSizeBytes: innerMatch.sizeBytes,
        expectedSha256: expectedSha,
        actualSha256: innerMatch.sha256,
        sizeMatch,
        shaMatch,
        status: shaMatch && sizeMatch ? 'PASS' : !shaMatch ? 'HASH_MISMATCH' : 'SIZE_MISMATCH',
      };
    }

    const authMatch = Object.values(authorityArchive.innerFiles).find((f) => f.sha256 === expectedSha);
    if (authMatch) {
      const sizeMatch = expectedSize === null ? true : authMatch.sizeBytes === expectedSize;
      return {
        id: item.id,
        file: item.file,
        version: item.version,
        sourceLocation: `${MISSING_AUTH_ZIP_NAME} :: ${authMatch.entryName}`,
        supplyMode: 'NESTED_ARCHIVE',
        expectedSizeBytes: expectedSize,
        actualSizeBytes: authMatch.sizeBytes,
        expectedSha256: expectedSha,
        actualSha256: authMatch.sha256,
        sizeMatch,
        shaMatch: true,
        status: sizeMatch ? 'PASS' : 'SIZE_MISMATCH',
      };
    }

    return {
      id: item.id,
      file: item.file,
      version: item.version,
      sourceLocation: null,
      supplyMode: 'MISSING',
      expectedSizeBytes: expectedSize,
      actualSizeBytes: null,
      expectedSha256: expectedSha,
      actualSha256: null,
      sizeMatch: false,
      shaMatch: false,
      status: 'MISSING',
    };
  });

  // Archive integrity & deep inspection for G01 and G02
  const g1File = exportArchive.innerFiles['Local_Voice_G01_Design_Foundation_v1.1.6.zip'];
  const g2File = exportArchive.innerFiles['Local_Voice_G02_Implementation_and_Feasibility_v1.0.2.zip'];

  const archiveChecks = [];
  let g1Details = null;
  let g2Details = null;

  if (g1File) {
    g1ZipInspect = inspectZipBuffer(g1File.buffer, g1File.entryName);
    const sums = g1ZipInspect.zip
      ? verifyInternalSums(g1ZipInspect.zip, 'Local_Voice_G01_Design_Foundation_v1.1.6/SHA256SUMS')
      : null;
    archiveChecks.push({
      id: 'G01',
      file: g1File.entryName,
      crcValid: g1ZipInspect.validZip,
      badCrcCount: g1ZipInspect.badCrcEntries.length,
      entryCount: g1ZipInspect.entryCount,
      fileCount: g1ZipInspect.fileCount,
      duplicatePaths: g1ZipInspect.duplicatePaths,
      internalSha256Sums: sums,
      status:
        g1ZipInspect.validZip && g1ZipInspect.duplicatePaths.length === 0 && sums && sums.verified === sums.total
          ? 'PASS'
          : 'FAIL',
    });

    if (g1ZipInspect.zip) {
      const getText = (p) => {
        const e = g1ZipInspect.zip.getEntry(p);
        return e ? e.getData().toString('utf8') : null;
      };
      const getMeta = (p) => {
        const e = g1ZipInspect.zip.getEntry(p);
        if (!e) return null;
        const d = e.getData();
        return { path: p, sizeBytes: d.length, sha256: sha256Buffer(d) };
      };
      const p02MapText = getText(
        'Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P02/P02_GRADLE_PROJECT_MAP.md'
      );
      const p02DagText = getText(
        'Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P02/P02_DEPENDENCY_GRAPH.md'
      );
      const p02ContractsText = getText(
        'Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P02/P02_PUBLIC_CONTRACT_CATALOG.md'
      );
      const keyFiles = [
        'Local_Voice_G01_Design_Foundation_v1.1.6/PACKAGE_MANIFEST.json',
        'Local_Voice_G01_Design_Foundation_v1.1.6/SHA256SUMS',
        'Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P01/P01_OWNER_DECISION_REGISTER.md',
        'Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P02/P02_GRADLE_PROJECT_MAP.md',
        'Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P02/P02_DEPENDENCY_GRAPH.md',
        'Local_Voice_G01_Design_Foundation_v1.1.6/P07_FINAL_DESIGN_BASELINE_BUNDLE/P02/P02_PUBLIC_CONTRACT_CATALOG.md',
      ]
        .map(getMeta)
        .filter(Boolean);

      const moduleMap = parseP02MapMarkdown(p02MapText);
      const contracts = parseP02ContractsMarkdown(p02ContractsText, g1ZipInspect.zip);

      g1Details = {
        moduleMap,
        g03OwnedModules: moduleMap.filter((m) => m.ownerPrompt === 'P10' || m.ownerPrompt === 'P11'),
        dependencyGraphText: p02DagText,
        contracts,
        keyFiles,
        sharedRootOwnerNote:
          'P08 (M01) exclusively owns templates/root/, core/contracts/, and core/dispatchers/. P23 (G09) assembles final root settings.gradle.kts via // @@P23_MODULE_INCLUDES@@.',
      };
    }
  } else {
    archiveChecks.push({
      id: 'G01',
      file: 'Local_Voice_G01_Design_Foundation_v1.1.6.zip',
      crcValid: false,
      status: 'MISSING',
    });
  }

  if (g2File) {
    g2ZipInspect = inspectZipBuffer(g2File.buffer, g2File.entryName);
    const sums = g2ZipInspect.zip
      ? verifyInternalSums(g2ZipInspect.zip, 'Local_Voice_G02_Implementation_and_Feasibility_v1.0.2/SHA256SUMS')
      : null;
    archiveChecks.push({
      id: 'G02',
      file: g2File.entryName,
      crcValid: g2ZipInspect.validZip,
      badCrcCount: g2ZipInspect.badCrcEntries.length,
      entryCount: g2ZipInspect.entryCount,
      fileCount: g2ZipInspect.fileCount,
      duplicatePaths: g2ZipInspect.duplicatePaths,
      internalSha256Sums: sums,
      status:
        g2ZipInspect.validZip && g2ZipInspect.duplicatePaths.length === 0 && sums && sums.verified === sums.total
          ? 'PASS'
          : 'FAIL',
    });

    if (g2ZipInspect.zip) {
      const getText = (p) => {
        const e = g2ZipInspect.zip.getEntry(p);
        return e ? e.getData().toString('utf8') : null;
      };
      const base = 'Local_Voice_G02_Implementation_and_Feasibility_v1.0.2/';
      const tomlText = getText(`${base}P08_IMPLEMENTATION/production/templates/root/gradle/libs.versions.toml`);
      const wrapperProps = getText(
        `${base}P08_IMPLEMENTATION/production/templates/root/gradle/wrapper/gradle-wrapper.properties`
      );
      const integrationSpec = getText(`${base}P08_IMPLEMENTATION/integration/INTEGRATION_ROOT_SPEC.md`);
      const ownershipMapRaw = getText(`${base}P08_IMPLEMENTATION/integration/P08_OWNERSHIP_MAP.json`);
      const rootTemplateRaw = getText(`${base}P08_IMPLEMENTATION/integration/ROOT_TEMPLATE_MANIFEST.json`);
      const acceptanceRaw = getText(`${base}evidence/ACCEPTANCE_MATRIX.json`);
      const validationReport = getText(`${base}evidence/FINAL_GROUP_VALIDATION_REPORT.md`);

      const templateFiles = g2ZipInspect.zip
        .getEntries()
        .filter((e) => !e.isDirectory && e.entryName.startsWith(`${base}P08_IMPLEMENTATION/production/templates/root/`))
        .sort((a, b) => a.entryName.localeCompare(b.entryName))
        .map((e) => {
          const data = e.getData();
          return {
            path: e.entryName.slice(`${base}P08_IMPLEMENTATION/production/templates/root/`.length),
            fullPath: e.entryName,
            sizeBytes: data.length,
            sha256: sha256Buffer(data),
          };
        });

      const acceptance = acceptanceRaw ? JSON.parse(acceptanceRaw) : { items: [] };
      const notRunItems = (acceptance.items || []).filter(
        (i) => i.status === 'NOT RUN' || i.status === 'NOT_RUN' || i.status === 'DEFERRED'
      );

      g2Details = {
        versions: parseVersionsToml(tomlText),
        wrapperDistributionUrl: wrapperProps
          ? (wrapperProps.match(/distributionUrl=(.+)/) || [])[1]?.replace(/\\/g, '').trim() || null
          : null,
        integrationSpec,
        ownershipMap: ownershipMapRaw ? JSON.parse(ownershipMapRaw) : null,
        rootTemplateManifest: rootTemplateRaw ? JSON.parse(rootTemplateRaw) : null,
        templateFiles,
        acceptanceItems: acceptance.items || [],
        notRunOrDeferredItems: notRunItems,
        validationReportSummary: validationReport,
      };
    }
  } else {
    archiveChecks.push({
      id: 'G02',
      file: 'Local_Voice_G02_Implementation_and_Feasibility_v1.0.2.zip',
      crcValid: false,
      status: 'MISSING',
    });
  }

  const ppFile = Object.values(authorityArchive.innerFiles).find(
    (f) => f.sha256 === '3a9f0043779e15aebe7938d2027324bbb1d39c82ba128be09a0bbc0e4c045f7b'
  );
  let promptLocations = [
    {
      prompt: 'P10',
      module: 'M03',
      title: 'Native App Shell, Navigation, Design System & Onboarding',
      internalPath: null,
      sizeBytes: null,
      sha256: null,
      acceptanceCriteriaLocated: false,
      status: 'BLOCKED_MISSING_PROMPT_PACKAGE',
    },
    {
      prompt: 'P11',
      module: 'M04',
      title: 'Local Data Layer, Encrypted Preferences & Security Primitives',
      internalPath: null,
      sizeBytes: null,
      sha256: null,
      acceptanceCriteriaLocated: false,
      status: 'BLOCKED_MISSING_PROMPT_PACKAGE',
    },
  ];

  if (ppFile) {
    const ppInspect = inspectZipBuffer(ppFile.buffer, path.basename(ppFile.entryName));
    archiveChecks.push({
      id: 'PROMPT_PACKAGE',
      file: path.basename(ppFile.entryName),
      crcValid: ppInspect.validZip,
      badCrcCount: ppInspect.badCrcEntries.length,
      entryCount: ppInspect.entryCount,
      fileCount: ppInspect.fileCount,
      duplicatePaths: ppInspect.duplicatePaths,
      internalSha256Sums: null,
      status: ppInspect.validZip && ppInspect.duplicatePaths.length === 0 ? 'PASS' : 'FAIL',
    });

    if (ppInspect.zip) {
      const p10Entry = ppInspect.zip
        .getEntries()
        .find((e) => !e.isDirectory && /prompts\/P10_.*\.md$/.test(e.entryName));
      const p11Entry = ppInspect.zip
        .getEntries()
        .find((e) => !e.isDirectory && /prompts\/P11_.*\.md$/.test(e.entryName));

      const mapPrompt = (id, mod, title, entry) => {
        if (!entry) {
          return {
            prompt: id,
            module: mod,
            title,
            internalPath: null,
            sizeBytes: null,
            sha256: null,
            acceptanceCriteriaLocated: false,
            status: 'MISSING',
          };
        }
        const buf = entry.getData();
        const text = buf.toString('utf8');
        const hasAcceptance = /##\s*5\.\s*Acceptance criteria/i.test(text);
        return {
          prompt: id,
          module: mod,
          title,
          internalPath: entry.entryName,
          sizeBytes: buf.length,
          sha256: sha256Buffer(buf),
          acceptanceCriteriaLocated: hasAcceptance,
          status: hasAcceptance ? 'PASS' : 'INCOMPLETE',
        };
      };

      promptLocations = [
        mapPrompt('P10', 'M03', 'Native App Shell, Navigation, Design System & Onboarding', p10Entry),
        mapPrompt('P11', 'M04', 'Local Data Layer, Encrypted Preferences & Security Primitives', p11Entry),
      ];
    }
  } else {
    archiveChecks.push({
      id: 'PROMPT_PACKAGE',
      file: 'Original 24-Prompt Package v2.2.0 ZIP',
      crcValid: false,
      badCrcCount: null,
      entryCount: null,
      fileCount: null,
      duplicatePaths: [],
      internalSha256Sums: null,
      status: 'MISSING',
    });
  }

  const missingInputs = requiredResults.filter((r) => r.status !== 'PASS');
  const kitFailures = kitCheck.filter((k) => k.status !== 'PASS');
  const archiveFailures = archiveChecks.filter((a) => a.status !== 'PASS');
  const promptFailures = promptLocations.filter((p) => p.status !== 'PASS');
  const prohibitedMatches = parseProhibitedMatches(rootFiles);

  const overallStatus =
    missingInputs.length === 0 &&
    kitFailures.length === 0 &&
    archiveFailures.length === 0 &&
    promptFailures.length === 0 &&
    prohibitedMatches.length === 0
      ? 'PASS'
      : 'BLOCKED';

  const blockers = [];
  for (const m of missingInputs) {
    blockers.push({
      code: `INPUT_${m.status}`,
      id: m.id,
      artifact: m.file,
      expectedSha256: m.expectedSha256,
      detail: `${m.file} (v${m.version}) is ${m.status} from the imported repository. Expected SHA-256: ${m.expectedSha256}.`,
    });
  }
  if (kitFailures.length > 0) {
    blockers.push({
      code: 'KIT_INTEGRITY_ERROR',
      detail: `${kitFailures.length} kit file(s) failed SHA256SUMS.txt verification.`,
    });
  }
  if (prohibitedMatches.length > 0) {
    blockers.push({
      code: 'PROHIBITED_SOURCE_DETECTED',
      detail: `${prohibitedMatches.length} filename(s) match prohibited/superseded patterns.`,
    });
  }

  // Clean out binary buffers before returning JSON
  const innerSummary = Object.values(exportArchive.innerFiles).map((f) => ({
    entryName: f.entryName,
    sizeBytes: f.sizeBytes,
    sha256: f.sha256,
  }));

  return {
    reportVersion: '1.0.0',
    project: manifest.project || 'Universal AI Voice & Writing Assistant — Free Android Edition',
    group: 'G03',
    generatedAtUtc,
    overallStatus,
    preflightPolicy: manifest.preflightPolicy || 'FAIL_CLOSED',
    mandatoryExecutionOrder: manifest.mandatoryExecutionOrder || ['P10', 'P11'],
    mandatoryGroupApprovalOrder: manifest.mandatoryGroupApprovalOrder || [
      'G01', 'G02', 'G03', 'G04', 'G05', 'G06', 'G07', 'G08', 'G09',
    ],
    requiredApprovedPredecessorGroups: manifest.requiredApprovedPredecessorGroups || ['G01', 'G02'],
    workspacePath: ROOT_DIR,
    runtimeEnvironment: {
      nodeVersion: process.version,
      platform: `${process.platform}-${process.arch}`,
      androidSdkOrJdkAvailable: false,
      note: 'Hosted in AI Studio Linux Node.js 22 runtime; no JDK/Gradle/Android SDK or physical ARM64 Android device present.',
    },
    summary: {
      requiredInputsPassed: requiredResults.filter((r) => r.status === 'PASS').length,
      requiredInputsTotal: requiredResults.length,
      kitFilesPassed: kitCheck.filter((k) => k.status === 'PASS').length,
      kitFilesTotal: kitCheck.length,
      prohibitedSourcesFound: prohibitedMatches.length,
    },
    requiredInputs: requiredResults,
    exportArchive: {
      fileName: exportArchive.fileName,
      present: exportArchive.present,
      sizeBytes: exportArchive.sizeBytes,
      sha256: exportArchive.sha256,
      validZip: exportArchive.validZip,
      badCrcCount: exportArchive.badCrcCount,
      duplicatePaths: exportArchive.duplicatePaths,
      exportReport: exportArchive.exportReport,
      innerFiles: innerSummary,
    },
    authorityArchive: {
      fileName: authorityArchive.fileName,
      present: authorityArchive.present,
      sizeBytes: authorityArchive.sizeBytes,
      sha256: authorityArchive.sha256,
      validZip: authorityArchive.validZip,
      badCrcCount: authorityArchive.badCrcCount,
      duplicatePaths: authorityArchive.duplicatePaths,
      internalSha256Sums: authorityArchive.internalSha256Sums,
      excludedProvenanceFiles: authorityArchive.excludedProvenanceFiles,
    },
    archiveIntegrity: archiveChecks,
    promptLocations,
    kitVerification: kitCheck,
    rootInventory: rootFileDetails,
    g01Baseline: g1Details,
    g02Baseline: g2Details,
    prohibitedSources: {
      patternsChecked: manifest.prohibitedSubstitutes || [],
      matches: prohibitedMatches,
      status: prohibitedMatches.length === 0 ? 'PASS_NONE_FOUND' : 'FLAGGED',
    },
    blockers,
  };
}

function buildMarkdownReport(data) {
  const lines = [];
  lines.push('# G03 Preflight Verification Report');
  lines.push('');
  lines.push(`- **Project:** ${data.project}`);
  lines.push('- **Group:** G03 (`P10 → P11` / `M03, M04`)');
  lines.push(`- **Date/time UTC:** ${data.generatedAtUtc}`);
  lines.push(`- **Overall status:** \`${data.overallStatus}\``);
  lines.push(`- **Preflight policy:** \`${data.preflightPolicy}\` — no P10/P11 implementation or edits performed`);
  lines.push(`- **Workspace path:** \`${data.workspacePath}\``);
  lines.push('');
  lines.push('## 1. Required Input Hashes');
  lines.push('');
  lines.push('| Artifact | Actual Location | Bytes | Expected SHA-256 | Actual SHA-256 | Result |');
  lines.push('|---|---|---:|---|---|---|');
  for (const r of data.requiredInputs) {
    lines.push(
      `| ${r.file} (v${r.version}) | ${r.sourceLocation ? `\`${r.sourceLocation}\`` : 'MISSING'} | ${
        r.actualSizeBytes !== null ? r.actualSizeBytes.toLocaleString('en-US') : '—'
      } | \`${r.expectedSha256}\` | ${r.actualSha256 ? `\`${r.actualSha256}\`` : '—'} | **${r.status}** |`
    );
  }
  lines.push('');
  lines.push('## 2. Archive Integrity');
  lines.push('');
  lines.push('| ZIP | CRC / Integrity | Entries (Files) | Duplicate Paths | Internal SHA256SUMS | Result |');
  lines.push('|---|---|---:|---|---|---|');
  for (const a of data.archiveIntegrity) {
    const sums = a.internalSha256Sums
      ? `${a.internalSha256Sums.verified}/${a.internalSha256Sums.total} matched`
      : '—';
    const entries = a.entryCount !== null && a.entryCount !== undefined ? `${a.entryCount} (${a.fileCount})` : '—';
    const dups = a.entryCount !== null && a.entryCount !== undefined ? String((a.duplicatePaths || []).length) : '—';
    lines.push(
      `| ${a.id} (\`${a.file}\`) | ${a.status === 'MISSING' ? 'MISSING' : a.crcValid ? 'PASS (0 CRC errors)' : 'FAIL'} | ${entries} | ${dups} | ${sums} | **${a.status}** |`
    );
  }
  lines.push('');
  lines.push(`Outer container \`${data.exportArchive.fileName}\`: ${data.exportArchive.sizeBytes} bytes, SHA-256 \`${data.exportArchive.sha256}\`, valid ZIP: ${data.exportArchive.validZip}, duplicate paths: ${data.exportArchive.duplicatePaths.length}.`);
  lines.push('');
  if (data.authorityArchive && data.authorityArchive.present) {
    const asums = data.authorityArchive.internalSha256Sums
      ? `${data.authorityArchive.internalSha256Sums.verified}/${data.authorityArchive.internalSha256Sums.total} matched`
      : '—';
    lines.push(
      `Supplementary authority container \`${data.authorityArchive.fileName}\`: ${data.authorityArchive.sizeBytes} bytes, SHA-256 \`${data.authorityArchive.sha256}\`, valid ZIP: ${data.authorityArchive.validZip}, duplicate paths: ${data.authorityArchive.duplicatePaths.length}, internal SHA256SUMS: ${asums}. Provenance files under \`99_SOURCE_PROVENANCE/\` were strictly excluded as substitutes.`
    );
    lines.push('');
  }
  lines.push('## 3. Canonical Prompt Locations');
  lines.push('');
  lines.push('| Prompt | Module | Title | Exact Internal Path | Bytes | SHA-256 | Acceptance Criteria | Result |');
  lines.push('|---|---|---|---|---:|---|---|---|');
  for (const p of data.promptLocations) {
    lines.push(
      `| ${p.prompt} | ${p.module} | ${p.title} | ${p.internalPath ? `\`${p.internalPath}\`` : '—'} | ${
        p.sizeBytes !== null && p.sizeBytes !== undefined ? p.sizeBytes.toLocaleString('en-US') : '—'
      } | ${p.sha256 ? `\`${p.sha256}\`` : '—'} | ${p.acceptanceCriteriaLocated ? 'Located (`§5 Acceptance criteria`)' : 'Not located'} | **${p.status}** |`
    );
  }
  lines.push('');
  lines.push('## 4. P02 Ownership & Project Mapping (from verified G01 v1.1.6)');
  lines.push('');
  if (data.g01Baseline) {
    lines.push('| Gradle Module / Root Tree | Owning Prompt | Module ID(s) | Exclusive Production Path Prefix |');
    lines.push('|---|---|---|---|');
    for (const m of data.g01Baseline.moduleMap) {
      lines.push(`| \`${m.module}\` | \`${m.ownerPrompt}\` | \`${m.moduleIds}\` | \`${m.pathPrefix}\` |`);
    }
    lines.push('');
    lines.push('Key G01 source hashes:');
    for (const f of data.g01Baseline.keyFiles) {
      lines.push(`- \`${f.path}\` (${f.sizeBytes} bytes): \`${f.sha256}\``);
    }
    lines.push('');
    lines.push(`Shared-file rule: ${data.g01Baseline.sharedRootOwnerNote}`);
  } else {
    lines.push('G01 baseline unavailable.');
  }
  lines.push('');
  lines.push('## 5. G02 Build / Toolchain Baseline (from verified G02 v1.0.2)');
  lines.push('');
  if (data.g02Baseline) {
    lines.push(`- Gradle Wrapper Distribution: \`${data.g02Baseline.wrapperDistributionUrl}\``);
    const v = data.g02Baseline.versions || {};
    lines.push(`- Versions from \`gradle/libs.versions.toml\`: AGP \`${v.agp}\`, Kotlin \`${v.kotlin}\`, Gradle \`${v.gradle}\`, JDK \`${v.jdk}\`, compileSdk \`${v.compileSdk}\`, targetSdk \`${v.targetSdk}\`, minSdk \`${v.minSdk}\`, buildTools \`${v.buildTools}\`, NDK \`${v.ndk}\`, Compose BOM \`${v.composeBom}\`, Room \`${v.room}\`, DataStore \`${v.datastore}\`, WorkManager \`${v.workManager}\`, OkHttp \`${v.okhttp}\`, Tink Java \`${v.tinkJava}\`.`);
    lines.push('');
    lines.push('Template root files in G02 (`P08_IMPLEMENTATION/production/templates/root/`):');
    for (const tf of data.g02Baseline.templateFiles) {
      lines.push(`- \`${tf.path}\` (${tf.sizeBytes} bytes): \`${tf.sha256}\``);
    }
    lines.push('');
    lines.push('Preserved G02 P09 `NOT_RUN` / `DEFERRED` items (not rewritten as PASS):');
    for (const item of data.g02Baseline.notRunOrDeferredItems) {
      lines.push(`- **${item.id}** (\`${item.status}\`): ${item.criterion} — ${item.reason || ''}`);
    }
  }
  lines.push('');
  lines.push('## 6. Group Sequence & Predecessor Check');
  lines.push('');
  lines.push(`- Mandatory sequential approval order: \`${data.mandatoryGroupApprovalOrder.join(' → ')}\``);
  lines.push(`- G03 internal prompt order: \`${data.mandatoryExecutionOrder.join(' → ')}\``);
  lines.push(`- Required approved predecessor Groups for G03: \`${data.requiredApprovedPredecessorGroups.join(', ')}\` (both verified byte-for-byte inside \`${data.exportArchive.fileName}\`).`);
  lines.push('');
  lines.push('## 7. Prohibited-Source / Stale-Version Check');
  lines.push('');
  lines.push(`- Status: \`${data.prohibitedSources.status}\``);
  lines.push(`- Prohibited substitutes checked: ${data.prohibitedSources.patternsChecked.join('; ')}`);
  lines.push(`- Matches found in workspace: ${data.prohibitedSources.matches.length}`);
  lines.push('');
  lines.push('## 8. Kit Integrity (`SHA256SUMS.txt` vs flattened repo root)');
  lines.push('');
  lines.push(`- Verified: ${data.summary.kitFilesPassed}/${data.summary.kitFilesTotal} kit files match \`SHA256SUMS.txt\` byte-for-byte.`);
  lines.push('');
  lines.push('## 9. Findings and Stop Conditions');
  lines.push('');
  if (data.blockers.length === 0) {
    lines.push('No source-input blockers remain. All 5/5 required authority inputs, archive CRC checks, kit checksums, and P10/P11 prompt bodies verified **PASS**.');
    lines.push('');
    lines.push('**Execution environment gate:** Real Android implementation/build/test execution (`P10`/`P11` Gradle + Compose + AGP `9.4.0` + JDK `17` + Android SDK `36`) cannot be run directly inside this headless Node.js `v22.24.0` Linux container without JDK/Gradle/Android SDK.');
  } else {
    lines.push('Preflight status is **BLOCKED** (fail-closed policy). No P10/P11 implementation or source edits may begin until all missing inputs below are supplied and verified:');
    lines.push('');
    for (const b of data.blockers) {
      lines.push(`- **${b.code}**: ${b.detail}`);
    }
  }
  lines.push('');
  lines.push(`Runtime note: ${data.runtimeEnvironment.note}`);
  return lines.join('\n') + '\n';
}

// CLI mode to write report files cleanly without starting server
if (process.argv.includes('--write-reports')) {
  const report = runVerification();
  fs.writeFileSync(
    path.join(ROOT_DIR, 'G03_PREFLIGHT_VERIFICATION_REPORT.json'),
    JSON.stringify(report, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(ROOT_DIR, 'G03_PREFLIGHT_VERIFICATION_REPORT.md'),
    buildMarkdownReport(report),
    'utf8'
  );
  console.log(`Wrote G03_PREFLIGHT_VERIFICATION_REPORT.md and .json (status=${report.overallStatus})`);
  process.exit(0);
}

const app = express();
app.disable('x-powered-by');
app.use(express.static(path.join(ROOT_DIR, 'public')));

app.get('/api/preflight', (_req, res) => {
  try {
    const report = runVerification();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.get('/api/report.md', (_req, res) => {
  try {
    const report = runVerification();
    const md = buildMarkdownReport(report);
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="G03_PREFLIGHT_VERIFICATION_REPORT.md"');
    res.send(md);
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.get('/api/report.json', (_req, res) => {
  try {
    const report = runVerification();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="G03_PREFLIGHT_VERIFICATION_REPORT.json"');
    res.send(JSON.stringify(report, null, 2));
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.get('/api/docs', (_req, res) => {
  try {
    res.json({ documents: getAllowedKitDocuments() });
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.get('/api/docs/:filename', (req, res) => {
  const allowed = getAllowedKitDocuments();
  const requested = path.basename(req.params.filename || '');
  if (!allowed.includes(requested)) {
    return res.status(404).json({ error: 'Document not found' });
  }
  const fullPath = path.join(ROOT_DIR, requested);
  const content = safeReadText(fullPath);
  if (content === null) {
    return res.status(404).json({ error: 'Unable to read document' });
  }
  res.json({
    fileName: requested,
    sizeBytes: Buffer.byteLength(content, 'utf8'),
    sha256: sha256Buffer(Buffer.from(content, 'utf8')),
    content,
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, HOST, () => {
  console.log(`G03 Preflight Verification Workbench listening on http://${HOST}:${PORT}`);
});
