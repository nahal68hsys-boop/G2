# G03 Agent Handoff Kit v1.0.0

**Project:** Universal AI Voice & Writing Assistant — Free Android Edition  
**Group:** G03  
**Assigned prompts:** P10 → P11  
**Assigned modules:** M03, M04  
**Target submission:** `Local_Voice_G03_Native_App_Shell_and_Local_Data_v1.0.0.zip`  
**Kit state:** `READY_FOR_SOURCE_PREFLIGHT`; implementation must not begin until the preflight passes.

## এজেন্টকে কী দিতে হবে

এই ZIP-এর সঙ্গে নিচের পাঁচটি মূল source artifact দিতে হবে (অথবা source hash-সহ যাচাইযোগ্যভাবে একই ফাইলগুলোর exact copy):

1. অনুমোদিত G01 ZIP — `Local_Voice_G01_Design_Foundation_v1.1.6.zip`
2. অনুমোদিত G02 ZIP — `Local_Voice_G02_Implementation_and_Feasibility_v1.0.2.zip`
3. মূল Master Architecture v3.1.0
4. মূল 24-Prompt Package v2.2.0 ZIP
5. Original Master Operating Prompt v2.0.3

এই kit-এ কেবল G01 approval record এবং G02 handoff summary দেওয়া হয়েছে। **G01/G02 implementation ZIP, Architecture v3.1.0, Prompt Package v2.2.0 বা Master Operating Prompt v2.0.3-এর bytes এই kit-এ নেই।** এদের জায়গায় কোনো placeholder বা পুরোনো version ব্যবহার করা যাবে না।

## চালানোর ক্রম

1. প্রথমে `02_AGENT_PROMPTS/G03_PREFLIGHT_VERIFICATION_PROMPT_v1.0.0.md` দিন। এজেন্ট শুধু ফাইল খুঁজে, hash/ZIP integrity যাচাই করে এবং P10/P11 source prompt ও P02 project map শনাক্ত করে রিপোর্ট দেবে। এই ধাপে কোনো code edit/implementation নয়।
2. Preflight `PASS` হলে একই এজেন্টকে `02_AGENT_PROMPTS/G03_IMPLEMENTATION_LAUNCH_PROMPT_v1.0.0.md` দিন। Preflight-এ `STOP/BLOCKED` থাকলে আগে missing/mismatched source ঠিক করতে হবে।
3. এজেন্ট P10 শেষ করে checkpoint দেবে, তারপর P11 করবে। একটি G03 final ZIP-ই জমা দেবে।
4. এজেন্টের final status হবে `SUBMITTED — READY FOR INDEPENDENT REVIEW` অথবা `CHANGES_REQUIRED`; এজেন্ট নিজে G03 approve করতে পারবে না।

## স্থির প্রকল্প সিদ্ধান্ত

- ঠিক 24টি prompt: P00–P23; ঠিক 19টি module: M01–M19; ঠিক 9টি group: G01–G09।
- Group approval order: `G01 → G02 → G03 → G04 → G05 → G06 → G07 → G08 → G09`।
- G03 = P10 + P11 = M03 + M04। Internal order: `P10 → P11`।
- G03-এর approved predecessor ZIP: G01 এবং G02—দুটিই।
- parallel-development amendment/package ও 2.3.x prompt package পরিত্যক্ত ঐতিহাসিক উপাদান; বর্তমান authority নয়।

## এই kit কী নয়

এটি মূল Architecture বা P10/P11 prompt-এর বিকল্প নয়; এটি agent handoff, preflight gate, work order এবং reporting templates। Missing source artifact না পেলে agent-কে কাজ অনুমান করে শুরু করতে দেওয়া যাবে না।
