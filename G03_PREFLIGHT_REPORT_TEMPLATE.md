# G03 Preflight Verification Report

- Project:
- Group: G03
- Date/time UTC:
- Overall status: `PASS | BLOCKED`
- Workspace path:

## 1. Required input hashes

| Artifact | Actual file path | Bytes | Expected SHA-256 | Actual SHA-256 | Result |
|---|---|---:|---|---|---|
| G01 v1.1.6 ZIP | | | `df507c3058a2e7551f92c58110cf756585329391177222d9dce18ca1bd9c7da5` | | |
| G02 v1.0.2 ZIP | | | `6aba7270ed7daa21f09682d56b1b89053dbe13d4c16e5ab25b8bcf7c8768d23a` | | |
| Architecture v3.1.0 | | | `96bf3b1386bc58fd74927279556d1689040378d9dc2dcc43e4aeee99c28ff648` | | |
| Prompt Package v2.2.0 | | | `3a9f0043779e15aebe7938d2027324bbb1d39c82ba128be09a0bbc0e4c045f7b` | | |
| Master Prompt v2.0.3 | | | `846fd5f9dee1fc32b7b596c512a10f6571eaea7a7374abcf6139c30982e7377b` | | |

## 2. Archive integrity

| ZIP | CRC / testzip | Duplicate paths | Clean extraction | Result |
|---|---|---|---|---|
| G01 | | | | |
| G02 | | | | |
| Prompt Package | | | | |

## 3. Canonical prompt locations

| Prompt | Exact internal path | SHA-256 | Acceptance criteria located | Result |
|---|---|---|---|---|
| P10 | | | | |
| P11 | | | | |

## 4. P02 ownership and project mapping

Record exact M03 and M04 project names, production paths, test paths, dependencies, shared file ownership and source hashes. No inferred paths.

## 5. G02 build/toolchain baseline

Record wrapper, settings, root build files, version catalogue, build logic and exact JDK/Kotlin/AGP/Gradle values with source paths/hashes.

## 6. Group sequence and predecessor check

Confirm G03 predecessors are approved G01 + G02; confirm G01→G09 sequential order.

## 7. Prohibited-source / stale-version check

List searched files and confirm no v2.3.x/v2.1.x/parallel packages were treated as current authority.

## 8. Findings and stop conditions

List every mismatch, missing input, unresolved ownership issue or `NOT_RUN` item. State precisely why the result is PASS or BLOCKED.
