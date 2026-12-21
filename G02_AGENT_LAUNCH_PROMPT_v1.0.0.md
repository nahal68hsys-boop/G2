# G02 Agent Launch Prompt v1.0.0
## Universal AI Voice & Writing Assistant — Free Android Edition

You are being assigned **G02 only**. Your task is to independently locate, inspect, verify, implement, validate, package, and report the G02 work. Do not begin coding until the exact required files have been identified and the preflight gates below have passed.

## 0. FIRST ACTION — IDENTIFY THE EXACT REQUIRED FILES

Before changing, creating, deleting, formatting, or committing any project file:

1. Confirm that the connected repository is `nahal68hsys-boop/g1-gold`. Inspect the current branch and working-tree status. If the current branch is not `g02/handoff-v1.0.1`, safely switch/checkout the existing `g02/handoff-v1.0.1` branch before doing any project work. If there are uncommitted changes that cannot be preserved safely, or if the branch cannot be checked out, stop and report `BLOCKED`. Do not work on or push to `main`.
2. Identify the repository root and record the exact paths of all relevant files. Use a recursive file listing and targeted filename searches; do not assume a file exists because it is mentioned in this prompt.
3. Locate these exact G02 handoff inputs:
   - `G02_HANDOFF/INPUTS/Local_Voice_G02_Preparation_Package_v1.0.1.zip`
   - `G02_HANDOFF/INPUTS/Local_Voice_G02_Preparation_Package_v1.0.1.zip.sha256`
   - `G02_HANDOFF/INPUTS/G01_INDEPENDENT_APPROVAL_RECORD_v1.0.0.md`
   - `G02_HANDOFF/INPUTS/G01_INDEPENDENT_APPROVAL_RECORD_v1.0.0.md.sha256`
4. Locate the existing G01 source container in the repository root:
   - `dedicated-g01-repository (2).zip`
5. Inspect the full paths and actual contents of the files found. Report the exact path, byte size, and SHA-256 of each ZIP and authority file. Do not treat a matching filename as proof of matching content.

**Required first response/report:** provide a file-identification table with columns `Required item`, `Exact path found`, `Bytes`, `SHA-256`, and `Status`. Then provide one overall result: `PREFLIGHT READY` or `BLOCKED`.

### Mandatory stop rule

The G02 Preparation Package is expected to be uploaded at the exact path above by the repository owner. If it is missing, if the checksum sidecar is missing, or if its SHA-256 does not equal the expected value below, stop immediately. Do not begin P08, do not create production code, do not substitute a different ZIP, and report `BLOCKED — REQUIRED G02 PREPARATION PACKAGE NOT VERIFIED`.

Expected G02 Preparation Package identity:

- Filename: `Local_Voice_G02_Preparation_Package_v1.0.1.zip`
- Expected size: `602,768` bytes
- Expected SHA-256: `41e7996f56ebc91c49129d1060930ff15e8b2d3753f29500473078ddff4af8df`

## 1. VERIFY THE G01 PREDECESSOR — NO SUBSTITUTIONS

The approval record identifies the sole valid G02 predecessor:

- Filename: `Local_Voice_G01_Design_Foundation_v1.1.6.zip`
- Expected size: `685,562` bytes
- Expected SHA-256: `df507c3058a2e7551f92c58110cf756585329391177222d9dce18ca1bd9c7da5`
- Outer source container: `dedicated-g01-repository (2).zip`
- Exact inner path: `release/Local_Voice_G01_Design_Foundation_v1.1.6.zip`

The outer archive is only a container. Extract it into a temporary, isolated preflight directory; locate the exact inner release path; extract/copy the inner ZIP without altering the original container; and calculate the inner ZIP's byte size and SHA-256. Verify ZIP CRC/integrity. The inner ZIP must match both expected size and SHA-256 exactly.

Do not use G01 v1.1.5, v1.1.4, any older release, or the outer container itself as a substitute. If the exact inner v1.1.6 is absent, corrupt, or mismatched, stop before P08 and report `BLOCKED — APPROVED G01 PREDECESSOR NOT VERIFIED`.

Read the approval record and independently verify the actual ZIP bytes. The approval memo alone is not a substitute for the archive.

**Known historical-status distinction:** the repository root contains a historical `SUBMISSION_SUMMARY.json` that refers to the earlier v1.1.5 candidate/status. It is not the approval authority for v1.1.6 and must not override the explicit `G01_INDEPENDENT_APPROVAL_RECORD_v1.0.0.md` decision for the exact v1.1.6 artifact. Preserve that historical file; do not edit or delete it. This distinction does not waive the mandatory extraction, exact size, SHA-256, and CRC checks for the actual inner v1.1.6 ZIP.

## 2. VERIFY ALL AUTHORITY AND INPUTS

Only after both ZIPs pass their exact identity checks:

1. Extract the G02 Preparation Package into a temporary isolated directory.
2. Verify every ZIP entry and CRC. Verify every record in its internal `SHA256SUMS`; do not ignore missing, extra, duplicate, or mismatched records.
3. Read the full G02 Work Order before any implementation. Its controlling file is `01_WORK_ORDER/AGENT_GROUP_G02_WORK_ORDER_v1.0.1.md`.
4. Read and validate the included authority files and their pinned versions/hashes:
   - Architecture v3.1.0
   - Global Master Operating Prompt v2.0.3
   - Original G01 Work Order v1.0.3
   - Required Inputs Kit v1.0.1
   - Quality-Assured Prompt Package v2.2.0
5. Read both original atomic prompts and their review files: P08 and P09. Do not rewrite or silently alter the original atomic prompt text.
6. Inspect the exact G01 predecessor's P01/P02/P05/P06/P07 documents required by the Work Order. Confirm their paths and content.
7. Compare every version/hash against the package's manifests, source register, and Work Order. Any unresolved conflict or missing authority file is a stop condition. Do not repair authority documents by guessing.

The governing project structure is fixed and sequential:
- Exactly 24 atomic prompts: P00–P23.
- Exactly 19 modules: M01–M19.
- Exactly 9 Groups: G01–G09.
- Group order: G01 → G02 → G03 → G04 → G05 → G06 → G07 → G08 → G09.
- Group allocation: G01=P00–P07; G02=P08–P09; G03=P10–P11; G04=P12–P13; G05=P14–P15; G06=P16–P17; G07=P18–P20; G08=P21; G09=P22–P23.
- G02's only external predecessor is the approved G01 v1.1.6 ZIP.
- P08 then P09 are internal sequential stages of one G02 Group and produce exactly one final G02 Group ZIP.
- P23 alone owns final repository-root reconstruction.

Do not use or revive any superseded parallel architecture, parallel DAG, ten-Group/G10 plan, parallel interface registry, IFC additions, or other abandoned plan. Do not add unapproved architecture or paths.

## 3. EXECUTE G02 ONLY — P08 THEN P09

### Stage P08 — M01 implementation

1. Execute only the work assigned to P08 by the original P08 atomic prompt and G02 Work Order.
2. Implement only the P08-authorized M01 production scope and exact owned paths.
3. Preserve all G01-approved decisions and constraints. Do not expand scope or redesign unrelated modules.
4. Use the locked toolchain and versions from the approved G01 decisions and the included locked toolchain reference. Do not upgrade, downgrade, or replace versions without explicit authority.
5. Build and run all required tests, static checks, and validation commands that the actual environment supports. Capture command lines, exit codes, test counts, and logs.
6. Do not claim a test passed unless it was actually executed and its result was observed. If Android SDK, JDK, emulator/device, Gradle, network access, or another dependency is unavailable, record the exact limitation and mark the affected check NOT RUN/BLOCKED; do not fabricate results.
7. Complete and internally review P08's deliverables before beginning P09.

### Stage P09 — M02 feasibility and validation only

1. Start P09 only after P08 implementation and its required checks are complete.
2. Execute P09 strictly as feasibility/runtime benchmark/device-capability evidence and validation, following the original P09 atomic prompt.
3. P09 is validation-only. It must have exactly:
   - `productionModules = []`
   - `ownedProductionPaths = []`
4. P09 must not create, modify, or claim ownership of production implementation files. Do not turn P09 into an implementation stage.
5. Report actual device/runtime evidence and environmental limitations. Clearly separate measured results, unavailable tests, and reasoned analysis.

## 4. REPOSITORY AND CHANGE CONTROL

- Keep all work on `g02/handoff-v1.0.1` or a clearly named child branch based on it. Never push G02 changes to `main`.
- Preserve existing repository files and history. Do not delete or overwrite G01 artifacts, historical evidence, unrelated website files, or existing repository metadata.
- Do not alter the original G02 input package or its embedded source documents.
- Before editing, record `git status` and the starting commit. Before final packaging, show a complete changed-files list and explain each changed path's P08 ownership or its non-production evidence role.
- Do not start G03 or any later Group.
- Do not create separate final ZIPs for P08 and P09. They are one G02 Group.
- Do not merge a pull request or modify the protected/main branch. Push the completed G02 work to the G02 branch and create a draft PR only if the repository workflow supports it and all preflight/execution gates have passed.

## 5. REQUIRED FINAL G02 PACKAGE

Produce exactly one final Group archive with this exact filename:

`Local_Voice_G02_Implementation_and_Feasibility_v1.0.0.zip`

The archive must contain, as required by the Work Order and manifests:

- P08 M01 implementation source and required configuration.
- P08 completion report, execution log, changed-files register, and real test/build evidence.
- P09 feasibility/runtime/device-capability report, execution log, and validation evidence.
- Explicit P09 validation-only ownership fields with both arrays empty.
- Updated source/baseline and package manifests as required by the Work Order.
- A complete `SHA256SUMS` covering all final package payload files.
- A README that identifies G01 predecessor version/hash and G02 package version.
- No unrelated G03–G09 implementation.

Run a clean final extraction and independent verification of the final G02 ZIP: ZIP CRC, duplicate-path detection, required-path presence, SHA-256 manifest validation, and consistency between reports, manifests, and actual files. Record final archive byte size and SHA-256.

## 6. FINAL REPORT — FACTS ONLY

Provide:
1. Preflight file-identification table and exact verified hashes.
2. The actual starting commit and G02 branch name.
3. P08 scope completed, exact changed paths, build/test commands and observed outcomes.
4. P09 evidence, checks performed, limitations, and confirmation that both production ownership arrays are empty.
5. Final ZIP filename, byte size, SHA-256, and repository path.
6. Commit SHA and draft PR URL, if one was actually created.
7. Any blocked/not-run items and why.
8. A clear result: `G02 COMPLETE — READY FOR INDEPENDENT REVIEW` only if every mandatory requirement is actually satisfied; otherwise `G02 BLOCKED` or `G02 INCOMPLETE`.

Never report completion based solely on generated documentation or a successful ZIP operation. The actual implementation, validation, evidence, and final package must exist and be independently verifiable.
