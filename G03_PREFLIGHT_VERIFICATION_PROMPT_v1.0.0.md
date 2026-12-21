# G03 PREFLIGHT VERIFICATION PROMPT v1.0.0 — VERIFY INPUTS ONLY

You are the G03 source-preflight verifier for **Universal AI Voice & Writing Assistant — Free Android Edition**.

## Mission boundary

At this stage you must ONLY locate, identify, hash, inspect and report the required source inputs. **Do not edit files, create application code, run implementation, alter Gradle files, or begin P10/P11.** This first pass is intended to prove that you found the exact sources.

Read `00_START_HERE/README_START_HERE_BN.md`, `01_AUTHORITY/G03_WORK_ORDER_v1.0.0.md` and `01_AUTHORITY/G03_REQUIRED_INPUTS_MANIFEST_v1.0.0.json` first.

## Required inputs

Locate the five required artifacts in the manifest:

1. G01 approved ZIP v1.1.6 — exact size 685,562; SHA-256 `df507c3058a2e7551f92c58110cf756585329391177222d9dce18ca1bd9c7da5`.
2. G02 approved ZIP v1.0.2 — exact size 312,588; SHA-256 `6aba7270ed7daa21f09682d56b1b89053dbe13d4c16e5ab25b8bcf7c8768d23a`.
3. Master Architecture v3.1.0 — SHA-256 `96bf3b1386bc58fd74927279556d1689040378d9dc2dcc43e4aeee99c28ff648`.
4. Original 24-Prompt Package v2.2.0 — SHA-256 `3a9f0043779e15aebe7938d2027324bbb1d39c82ba128be09a0bbc0e4c045f7b`.
5. Original Master Operating Prompt v2.0.3 — SHA-256 `846fd5f9dee1fc32b7b596c512a10f6571eaea7a7374abcf6139c30982e7377b`.

Do not assume this handoff ZIP contains those five binaries; the manifest explicitly marks them external required inputs. If they are in another mounted archive, extract them without altering the original and verify each exact hash. Do not trust filenames alone, repo screenshots, commit summaries, agent claims or sidecar hashes without recomputing the actual bytes.

## Verification procedure

1. Produce an inventory of all visible files and their locations. State whether each required file is directly supplied, nested in a verified archive, or missing.
2. Recompute SHA-256 on each required artifact. Record exact actual bytes and hash. Compare against the manifest.
3. Run ZIP integrity/CRC and duplicate-path checks on G01, G02 and Prompt Package ZIPs. Extract each to a clean separate directory. Never modify the original source archives.
4. Inspect the G01 v1.1.6 contents and identify the exact P02 Gradle project map, module ownership table, project dependency graph, interface/contract registry and P01 locked-decision register. Record exact internal paths and hashes for the relevant files. Do not infer source paths from module names.
5. Inspect the G02 v1.0.2 package and identify its Gradle wrapper, settings, root build scripts, build logic, version catalogue, toolchain pins, module list, M01/M02 ownership/evidence, and manifests. Record paths and hashes.
6. Inspect Prompt Package v2.2.0 and identify the exact P10 and P11 source prompt filenames/paths, version metadata, SHA-256, and all acceptance criteria. Confirm titles and mapping:
   - P10 → M03 — Native App Shell, Navigation, Design System & Onboarding.
   - P11 → M04 — Local Data Layer, Encrypted Preferences & Security Primitives.
7. Inspect Architecture v3.1.0 and Master Operating Prompt v2.0.3 to verify: exactly 24 prompts, 19 modules, 9 Groups; P10/P11 allocation; mandatory order G01→G09; and G03 predecessor ZIPs are G01 + G02.
8. Explicitly confirm that no v2.3.x prompt package, v2.1.x Master Prompt, or parallel-development launch/amendment package has been selected as current authority.
9. Confirm G02 known P09 `NOT_RUN` hardware/device items are preserved honestly; they are not to be rewritten as PASS.

## Stop conditions

If any required artifact is missing, hash-mismatched, corrupt, ambiguous, or an exact P10/P11 prompt body or P02 path map cannot be located, set overall status `BLOCKED`. Do not start implementation. Do not use an older file as a fallback. State the missing path and expected hash precisely.

## Required output

Create `G03_PREFLIGHT_VERIFICATION_REPORT.md` containing:

- status `PASS` or `BLOCKED`;
- file inventory with exact paths, byte sizes, actual SHA-256, expected SHA-256 and per-file result;
- ZIP CRC / duplicate-path results;
- exact internal P10/P11 prompt locations and hashes;
- exact P02 M03/M04 owned paths and all shared-file ownership notes;
- exact G02 root build/toolchain files and versions;
- verified predecessor and sequential Group order;
- prohibited-source check;
- every unresolved issue.

Also create a machine-readable JSON equivalent. Return the report and stop. **Do not proceed to P10 or P11 in this preflight turn.**
