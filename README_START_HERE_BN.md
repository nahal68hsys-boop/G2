# G02 Handoff — Start Here

**Repository:** `nahal68hsys-boop/g1-gold`  
**Handoff branch:** `g02/handoff-v1.0.1`  
**Current task:** G02 only — P08 followed by P09.

## Required files staged in this branch

- `G02_HANDOFF/G02_AGENT_LAUNCH_PROMPT_v1.0.0.md` — complete Text Prompt to paste into the coding agent.
- `G02_HANDOFF/INPUTS/Local_Voice_G02_Preparation_Package_v1.0.1.zip` — verified G02 preparation ZIP.
- `G02_HANDOFF/INPUTS/Local_Voice_G02_Preparation_Package_v1.0.1.zip.sha256` — expected ZIP SHA-256.
- `G02_HANDOFF/INPUTS/G01_INDEPENDENT_APPROVAL_RECORD_v1.0.0.md` — written approval record for the sole G02 predecessor.
- `G02_HANDOFF/INPUTS/G01_INDEPENDENT_APPROVAL_RECORD_v1.0.0.md.sha256` — approval record checksum.

## G02 Preparation ZIP verification

The original ZIP was uploaded to the repository root on `main`, its byte size and actual SHA-256 were verified, then the same Git blob was placed at the required input path on this handoff branch.

- Size: `602,768` bytes.
- SHA-256: `41e7996f56ebc91c49129d1060930ff15e8b2d3753f29500473078ddff4af8df`.
- Status: present and checksum-verified at `G02_HANDOFF/INPUTS/Local_Voice_G02_Preparation_Package_v1.0.1.zip`.

No further owner upload is required for this ZIP.

## G01 predecessor requirement

The agent must identify `dedicated-g01-repository (2).zip` in the repository root, extract its exact inner path `release/Local_Voice_G01_Design_Foundation_v1.1.6.zip`, and independently verify size `685,562` and SHA-256 `df507c3058a2e7551f92c58110cf756585329391177222d9dce18ca1bd9c7da5`. Never substitute v1.1.5/v1.1.4 or the outer container.

## Launch sequence

1. Open `G02_HANDOFF/G02_AGENT_LAUNCH_PROMPT_v1.0.0.md`.
2. Copy its complete text into the coding agent chat.
3. The agent must first identify all required files and report `PREFLIGHT READY` or `BLOCKED`. It must not start implementation until every required input passes.
