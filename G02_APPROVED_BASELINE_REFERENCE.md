# G02 Approved Baseline Reference — For G03 Preflight

**Approved artifact:** `Local_Voice_G02_Implementation_and_Feasibility_v1.0.2.zip`  
**Size:** 312,588 bytes  
**SHA-256:** `6aba7270ed7daa21f09682d56b1b89053dbe13d4c16e5ab25b8bcf7c8768d23a`  
**Decision:** G02 approved; G03 authorized to proceed after exact-source preflight.

## Required handling

This note records the approved G02 baseline identity and review boundary for the G03 handoff. It is not a substitute for the actual G02 ZIP or its own manifests/evidence. The agent must receive the real ZIP and independently recompute its SHA-256 before use.

The accepted G02 ZIP was checked for archive integrity, internal checksum inventory parity, package manifest inventory parity and file sizes/hashes. Its implementation ownership is P08/M01; P09 is validation-only. G03 must preserve the G02 foundation and work on its own M03/M04 paths, using the approved G01 P02 ownership map and G02 manifests to resolve exact file paths.

## Known downstream validation limitation

The accepted G02 package retained physical Android/device-dependent P09 checks as `NOT_RUN` because the required Android 14–17 ARM64 hardware/emulator and native model benchmark environment was not available. This was recorded as a known limitation and did not block G02 approval or G03 entry. G03 must not relabel these G02 tests as PASS or claim it executed them.

## Toolchain inheritance

G03 must read and inherit the exact approved Gradle wrapper, build scripts, Kotlin/AGP/Gradle/JDK versions, version catalogue and dependency conventions from G02 v1.0.2. This note intentionally does not restate or guess those version values.
