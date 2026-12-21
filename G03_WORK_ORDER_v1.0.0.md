# G03 Group Work Order v1.0.0

**Project:** Universal AI Voice & Writing Assistant — Free Android Edition  
**Group:** G03 — Native App Shell & Local Data Foundations  
**Prompt sequence:** P10 → P11  
**Module ownership:** M03, M04  
**Target artifact:** `Local_Voice_G03_Native_App_Shell_and_Local_Data_v1.0.0.zip`  
**Submission state:** `SUBMITTED — READY FOR INDEPENDENT REVIEW` only  
**Approval authority:** Project Owner / independent reviewer; never the implementation agent.

---

## 1. Authority and precedence

This Work Order is a derived G03 execution instruction. It does not amend the architecture, global master prompt, atomic prompt package, locked decisions, or existing module ownership.

Apply this authority order:

1. Explicit current Owner-approved decisions.
2. Canonical Master Architecture v3.1.0 and all locked P01 decisions preserved in approved G01 v1.1.6.
3. Original Master Operating Prompt v2.0.3 for the nine-group execution and predecessor rules.
4. Exact P10 and P11 prompt texts from the original 24-Prompt Package v2.2.0.
5. Approved G01 v1.1.6 and approved G02 v1.0.2 ZIPs, including their manifests, P02 project map, interfaces, root build foundation and actual implementation evidence.
6. This G03 Work Order for execution mechanics and package submission.

If any conflict appears, stop, identify the exact conflicting file/section/hash and request Owner resolution. Do not improvise a new product or architecture decision.

**Do not use as current authority:** Architecture v3.0.0, Prompt Package v2.3.0/v2.3.1, Master Prompt v2.1.x, parallel-development launch packages, parallel amendment kits, or any group-parallelization amendment. They are superseded/abandoned historical material.

## 2. Group order and predecessor gate

Mandatory approval order remains exactly:

`G01 → G02 → G03 → G04 → G05 → G06 → G07 → G08 → G09`.

G03 may start only after the actual supplied G01 and G02 ZIP bytes have independently passed the exact hash and package-integrity checks in §3.

The original Master Operating Prompt v2.0.3 predecessor matrix is:

| Group | Required approved predecessor Group ZIPs |
|---|---|
| G01 | None; exact source-input kit |
| G02 | G01 |
| **G03** | **G01, G02** |
| G04 | G01, G02, G03 |
| G05 | G01, G02, G04 |
| G06 | G01, G02, G03, G05 |
| G07 | G01, G02, G03, G04, G06 |
| G08 | G01, G02, G03, G04, G05, G06, G07 |
| G09 | G01, G02, G03, G04, G05, G06, G07, G08 |

This predecessor table and the mandatory sequential approval order are both binding. They are not permission to run Groups in parallel. The software module dependency graph is separate from the Agent Group approval order.

## 3. Immutable source identity — fail closed

The following identities must match the actual bytes supplied to the agent:

| Required input | Required version / identity | Exact size | SHA-256 |
|---|---|---:|---|
| Approved G01 Group ZIP | `Local_Voice_G01_Design_Foundation_v1.1.6.zip` | 685,562 bytes | `df507c3058a2e7551f92c58110cf756585329391177222d9dce18ca1bd9c7da5` |
| Approved G02 Group ZIP | `Local_Voice_G02_Implementation_and_Feasibility_v1.0.2.zip` | 312,588 bytes | `6aba7270ed7daa21f09682d56b1b89053dbe13d4c16e5ab25b8bcf7c8768d23a` |
| Master Architecture | v3.1.0 | — | `96bf3b1386bc58fd74927279556d1689040378d9dc2dcc43e4aeee99c28ff648` |
| Original 24-Prompt Package | v2.2.0 | — | `3a9f0043779e15aebe7938d2027324bbb1d39c82ba128be09a0bbc0e4c045f7b` |
| Original Master Operating Prompt | v2.0.3 | — | `846fd5f9dee1fc32b7b596c512a10f6571eaea7a7374abcf6139c30982e7377b` |

For the three authority artifacts whose byte sizes are not included in this manifest, the SHA-256 is the binding identity. Use the actual canonical source files; do not rename a different version to make it appear to match.

G01 approval record included at `01_AUTHORITY/G01_INDEPENDENT_APPROVAL_RECORD_v1.0.0.md` is a decision reference, not a replacement for the actual G01 ZIP. G02 approval summary at `01_AUTHORITY/G02_APPROVED_BASELINE_REFERENCE.md` is a handoff summary, not a replacement for the actual G02 ZIP.

Preflight must also confirm:
- Original Prompt Package v2.2.0 contains the exact P10 and P11 prompt bodies.
- Approved G01 v1.1.6 contains the authoritative P02 module ownership table, `P02_GRADLE_PROJECT_MAP`, real module dependency graph, interface/port references, and locked decisions.
- Approved G02 v1.0.2 contains its actual root Gradle/build foundation, version catalog/toolchain baseline, M01 production sources, tests, and manifests.
- The Master Operating Prompt v2.0.3 records G03 predecessor ZIPs as G01 + G02.

If any required file is missing, hash-mismatched, corrupt, ambiguous, or available only as an unverified repository export, STOP. Do not start P10 or P11 and do not use a prior version as substitute.

## 4. Exact G03 allocation

| Prompt | Module | Canonical prompt title |
|---|---|---|
| P10 | M03 | Native App Shell, Navigation, Design System & Onboarding |
| P11 | M04 | Local Data Layer, Encrypted Preferences & Security Primitives |

The prompt titles and module allocation are fixed. The exact normative task descriptions, interfaces, constraints, and acceptance criteria must be taken from the verified source prompt bodies in v2.2.0 and Architecture v3.1.0. This Work Order's summaries do not replace those source texts.

### P10 / M03 — orientation summary only

M03 owns the native application shell, screen/navigation framework, design system and onboarding surfaces that the exact P10 prompt assigns. Its responsibilities include the app shell and routing, common UI components and layout foundations, first-run/onboarding flow, and app-level permission/IME education and state presentation to the extent P10 specifies. The agent must implement only M03-owned behavior and must not implement future groups' feature logic as a shortcut.

### P11 / M04 — orientation summary only

M04 owns the reusable local data layer, encrypted preferences/secrets storage primitives and security foundations that the exact P11 prompt assigns. It may define/use the storage abstractions, database/preferences schema, migration behavior, encryption/key lifecycle and recovery mechanisms explicitly required by P11. It must not implement provider adapters, LLM business behavior, Whisper/model-download behavior, or features owned by later prompts/groups.

**Important:** The exact P10/P11 source prompts, Architecture v3.1.0, and locked Owner decisions override these summaries whenever a detail is more precise.

## 5. P10 then P11 — one Group, sequential internal gates

### Gate A — P10 / M03

1. Read all authority and source inputs before changing files.
2. Extract the P10 requirements, acceptance criteria, interfaces, test obligations and owned production paths into a traceability table.
3. Confirm the exact M03 Gradle project name and source/test paths from G01 v1.1.6 P02; do not infer them from the module name.
4. Implement P10 only, using G02's existing build/toolchain foundation.
5. Run all P10-required tests and relevant build/integration checks. Record commands, tool versions, exit codes, raw outputs and test counts.
6. Produce a P10 checkpoint report and file-change register.
7. Do not begin P11 until P10's own criteria pass. If P10 cannot pass, stop and report `CHANGES_REQUIRED` / `BLOCKED` with exact evidence.

### Gate B — P11 / M04

1. Re-read the P11 prompt and map its requirements to the exact M04-owned source/test paths from P02.
2. Confirm data/security interfaces against M01 and the G01 interface/contract definitions; do not change locked contracts.
3. Implement P11 only, preserving all P10-approved code and interfaces.
4. Run P11-required tests plus relevant M03↔M04 integration and group build checks.
5. Produce a P11 checkpoint report and update the consolidated file-change register.
6. If any P11 acceptance item is not met, stop and report it honestly.

## 6. Existing G02 baseline must be extended, not replaced

G02 v1.0.2 is the approved foundation. G03 must integrate its assigned modules into that foundation.

- Preserve the approved G02 build toolchain, Gradle wrapper, settings, root build conventions, dependency/version catalogue, build logic and Kotlin/AGP/Gradle/JDK pins.
- Do not create a competing second root Gradle project, a second wrapper, duplicate version catalog, duplicate root plugin management or duplicate root settings/build files.
- Do not rewrite or replace G02-owned M01 production paths, contracts, dispatchers, tests, or evidence.
- Read exact production path ownership and shared-file rules from G01 v1.1.6 P02 and G02 v1.0.2 manifests.
- Add/modify only the G03 M03/M04 paths that the canonical P02 ownership map assigns to G03.
- If registering M03/M04 requires a shared Gradle root file update, make only the specific additive change authorized by the canonical ownership/architecture rules; preserve all existing G02 content and record before/after hashes and rationale. If ownership is ambiguous, STOP for Owner clarification.
- Derive all module dependencies from P02 and source prompts. Do not remove real dependencies to make group order appear parallel, and do not invent new edges.
- Use exact project paths and contract identifiers from the source baseline; do not guess module names, file locations or schemas.

## 7. Scope boundaries — no extra groups

G03 is limited to P10/M03 and P11/M04. Do not implement P12–P23 or M05–M19. Do not pre-implement voice capture/IME internals, model downloaders, Whisper, local LLM engines, BYOK provider adapters, writing features, personalization, history/privacy business features, validation suites owned by later groups, or release engineering unless a P10/P11 source requirement explicitly assigns a small prerequisite interface to M03/M04. If uncertain, do not expand scope; record a dependency question.

Do not change:
- P01 locked decisions, approved CTR contracts/schemas, existing interface versions or owner decisions;
- G02 toolchain/version pins or M01 behavior;
- the 24-prompt allocation, 19-module mapping, nine-group model or sequential approval order;
- the original predecessor matrix;
- API keys, secrets or user data in source control, logs or test artifacts.

## 8. Required engineering and evidence discipline

- Implement real production code, not only stubs/placeholders, except where exact P10/P11 prompts explicitly call for a placeholder boundary for another group.
- Add meaningful automated tests for the acceptance criteria, negative paths, migrations, failure/recovery and integration boundaries as specified by the source prompts.
- Keep test evidence machine-readable where possible (JUnit XML, Gradle logs, test reports, coverage reports when required by source authority).
- Record every command exactly, working directory, toolchain version, exit code and observed result.
- Mark any device/hardware/network-dependent test `NOT_RUN` with the actual reason; never turn it into PASS from a fixture or mock.
- Do not fabricate test counts, test logs, build success, runtime version, device results, screenshots or hashes.
- No secrets, API keys, user-identifying data or real private content in test fixtures.
- Preserve deterministic builds and source-controlled dependency lock/version policy from G02.

## 9. Final G03 ZIP — one archive only

Produce exactly one final Group archive:

`Local_Voice_G03_Native_App_Shell_and_Local_Data_v1.0.0.zip`

Recommended internal contents (extend only if a source prompt/manifest requires more):

- `README_START_HERE.md`
- `PACKAGE_MANIFEST.json` with exact input artifact identities, included prompts P10/P11, module ownership, toolchain and output inventory.
- `G03_COMPLETION_REPORT.md`
- `G03_FILE_CHANGE_REGISTER.md` and machine-readable JSON equivalent.
- Complete source tree for G03-owned production and test paths integrated with G02 baseline.
- P10 checkpoint report and P11 checkpoint report.
- Actual build/test logs and machine-readable test results.
- Contract/interface compatibility evidence and module dependency/ownership verification.
- `SHA256SUMS` covering all package payload files (excluding only the checksum file itself if the implementation's checksum convention requires that).

Package one coherent G03 Group result. Do not submit separate independently versioned final P10 and P11 ZIPs. Do not include another Group's independent output archive inside G03.

After packaging, verify ZIP CRC, no duplicate paths, clean extraction, manifest inventory parity, and all listed file hashes. Include the actual SHA-256 of the final outer ZIP in the external submission summary.

## 10. Status and decision language

Allowed final states:
- `SUBMITTED — READY FOR INDEPENDENT REVIEW` — all source checks, P10/P11 work, required build/tests, manifests, package integrity and evidence are complete.
- `CHANGES_REQUIRED` — implementation or evidence has a correctable gap.
- `BLOCKED` — required source, authority, environment, ownership or external prerequisite is missing.

Never label the package `APPROVED`, `G03_COMPLETE_APPROVED`, or equivalent. Only the independent reviewer/Owner can approve G03 and authorize G04.

## 11. Agent's final response

Provide:
1. Final ZIP name, size and SHA-256.
2. Exact source identity table and preflight result.
3. P10/P11 checkpoint outcomes.
4. Build/test commands, tool versions, exit codes and raw evidence paths.
5. File-change summary and confirmation of G02 baseline preservation.
6. Any `NOT_RUN`, `BLOCKED`, deferred or hardware-dependent checks.
7. Explicit status from §10.

Do not claim completion based on an agent-generated summary alone; ensure the deliverable ZIP and raw evidence exist.
