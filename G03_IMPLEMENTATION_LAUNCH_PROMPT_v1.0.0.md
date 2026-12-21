# G03 IMPLEMENTATION LAUNCH PROMPT v1.0.0 — P10 THEN P11

Use this prompt only after the preceding `G03_PREFLIGHT_VERIFICATION_REPORT.md` has an overall `PASS` and the Owner has authorized implementation. If preflight is missing, BLOCKED, or not reviewed, do not start.

You are the implementation agent for **G03 — Native App Shell & Local Data Foundations** of **Universal AI Voice & Writing Assistant — Free Android Edition**.

## Mission

Execute exactly:

`P10 / M03 → checkpoint → P11 / M04 → final G03 package`

Use the verified exact source prompts from the Original Prompt Package v2.2.0 and the approved source artifacts. This launch prompt does not replace P10/P11. Open and follow the full P10 and P11 prompt text verbatim, including every requirement, task, interface, output, constraint, acceptance criterion and evidence rule.

## Hard locks

- Exactly 24 prompts, exactly 19 modules, exactly 9 Groups.
- Sequential Group approval order G01→G02→G03→G04→G05→G06→G07→G08→G09.
- G03 predecessor Group ZIPs: exact approved G01 v1.1.6 and G02 v1.0.2.
- G03 scope: only P10/M03 and P11/M04.
- Internal order: P10 before P11; one final G03 Group ZIP.
- Architecture v3.1.0, Prompt Package v2.2.0, Master Operating Prompt v2.0.3 are current authority.
- No parallel group execution and no parallel-era amendment/package as authority.
- No owner-locked decision, contract, schema, module ownership or product behavior may be changed without explicit written Owner approval.

## Mandatory process

### 1. Lock the source baseline

Use the successful preflight report. Recompute source hashes immediately before implementation. Preserve pristine source copies. Create a clean implementation workspace. Keep a complete before-state inventory and hashes.

### 2. P10 / M03 implementation

- Read P10 and Architecture v3.1.0 completely.
- Derive a requirement-to-file-to-test traceability matrix directly from P10.
- Derive M03 module name, production/test source paths, dependency edges and shared-file ownership from G01 P02; no guessed paths.
- Implement M03 completely as required by P10.
- Integrate with the already approved G02 project rather than creating a second project foundation.
- Preserve G02 root settings, Gradle wrapper, build logic, pinned toolchain, version catalogue and all M01-owned source/contracts. Any shared-root change must be narrowly additive, explicitly permitted by P02 ownership rules, justified and recorded.
- Run every P10-required test/build/integration check and preserve raw evidence.
- Create P10 checkpoint report and file-change register. If any P10 criterion fails, stop and return `CHANGES_REQUIRED` or `BLOCKED`; do not proceed to P11.

### 3. P11 / M04 implementation

Only after P10 checkpoint passes:
- Read P11 and all referenced Architecture, P01, P02 and contract/interface material.
- Derive M04 exact production/test paths and dependencies from P02.
- Implement the M04 local data/security primitives exactly as P11 requires.
- Preserve P10 behavior and G02 contracts; do not usurp future-group provider, LLM, model-download, speech or feature logic.
- Test persistence, migrations, encryption/key behavior, failure/recovery and other acceptance items exactly as P11 specifies. Do not invent acceptance values or convert unavailable hardware checks into PASS.
- Run M03↔M04 integration and full relevant build/test checks.
- Create P11 checkpoint report and update the cumulative change register.

### 4. Final verification and packaging

- Verify only G03-owned production files changed, except documented P02-authorized shared build integration changes.
- Verify G02-owned content, M01 contracts and locked decisions are preserved.
- Confirm the actual project dependency graph remains source-derived and acyclic where the source authority requires it.
- Re-run relevant test/build suites from a clean state and record real tool versions, commands, exit codes and raw logs.
- Produce a single `Local_Voice_G03_Native_App_Shell_and_Local_Data_v1.0.0.zip` with production source, tests, checkpoint reports, manifest, change register, raw evidence and SHA256SUMS.
- Verify ZIP CRC, duplicate paths, clean extraction, inventory parity and every internal hash.
- Compute the SHA-256 of the final outer ZIP.

## No fabrication / no self-approval

Do not fabricate code, test results, logs, build output, hardware results, tool versions, timestamps, hashes or path ownership. Mark unavailable checks `NOT_RUN` with exact reason. Never claim a passing suite from a test plan, mock or agent summary alone. Do not call the output approved. Your maximum allowed final state is `SUBMITTED — READY FOR INDEPENDENT REVIEW`.

## Final response

Return the actual ZIP attachment/path, outer ZIP SHA-256 and size; preflight identity summary; P10 and P11 checkpoint outcomes; exact commands, tool versions, exit codes and test counts; file-change summary; preserved-invariant evidence; known `NOT_RUN` / blockers; and the allowed final status. If the workspace cannot create or verify the ZIP, say so and submit `BLOCKED` rather than a completion claim.
