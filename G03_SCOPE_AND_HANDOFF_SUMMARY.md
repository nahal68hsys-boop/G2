# G03 Scope & Handoff Summary

## Fixed allocation

- G03 = P10 + P11.
- P10 = M03 — Native App Shell, Navigation, Design System & Onboarding.
- P11 = M04 — Local Data Layer, Encrypted Preferences & Security Primitives.
- Internal sequence P10 then P11.

## Workflow vs software dependency

Group approval sequence (`G01 → G02 → … → G09`) is an approval gate. It is not the Gradle/module dependency graph. Keep the actual module dependency edges and project paths specified by G01 v1.1.6 P02.

## G02 integration rules

G02 is already approved at v1.0.2. Treat it as the existing foundation. Do not replace its Gradle wrapper, root settings, version catalogue, build logic, toolchain or M01 implementation. Register and integrate G03-owned modules only where the canonical P02 map requires it. Resolve any shared file ownership from that map; never guess.

## G03 out of scope

All prompts except P10 and P11; all modules except M03 and M04; product behavior owned by later groups; architecture redesign; parallel execution; owner-decision or contract changes.
