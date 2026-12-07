# docs/DATASET_VERIFICATION.md — Phase 2 source audit

Date: 2026-12-05. Method: each cited URL was opened with `webfetch` (text, falling back to HTML/JS bundle where the page is client-rendered). A URL alone was not treated as proof; founder names, roles, experience and company descriptions were checked against the page content.

## Results

| # | Startup | Source opened | Company/relevance | Founder identity & role | Experience/background claims | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | RevRag AI | https://revrag.ai/about | Verified: Indian BFSI AI agents, Bengaluru HQ | Verified: Ashutosh Singh CEO & co-founder; Neeraj Gupta co-founder/CPO | "Three operators who have lived inside BFSI" supports the operator claim | Verified; added Bengaluru location |
| 2 | Qubera | https://qubera.club/team | Verified: Bengaluru personal-finance companion | Verified: Siddharth Uttam co-founder/CEO, Abhay Arya co-founder/CTO | IIT Bombay years, PE/VC, Neroex, FogTeams all stated | Verified; added Bengaluru location |
| 3 | Rivo | https://rivo.pe/about | Verified: Bengaluru AI financial companion | Verified: Chandresh Pancholi, Founder | Navi/Paytm/Flipkart, two-time founding engineer, BITS Pilani stated | Verified |
| 4 | Primetrace | https://tech.primetrace.com/about | Verified: Bengaluru consumer-AI house of apps | Verified: Abhishek Kejriwal, co-founder/CEO | No extra claims beyond role | Verified; **removed inferred `growth` stage** |
| 5 | Sign3 | https://sign3.ai/about | Verified: Gurugram fraud/identity AI | Verified: Arvinder Singla co-founder/CEO; Amit Chahal co-founder & Chief Data Officer | Zupee/IIT Delhi stated | Verified; corrected Amit's exact role |
| 6 | VakMithra AI | https://www.vakmithra.com/about | Verified: Bengaluru voice AI for 20 Indian languages | Verified: Vikram Rao co-founder/CEO, Priya Venkatesh co-founder/CTO | No extra claims beyond roles | Verified; added Bengaluru location |
| 7 | Naari Sutra | https://naarisutra.in/about + site JS bundle | Verified: Ranchi-based everyday-decision AI (site metadata) | Verified from site bundle: Ambalika Smiti (Founder), Karishma Kapadia (Co-Founder) | Analytics/data teams; 17+ yrs Microsoft engineering stated in bundle | Verified; added Ranchi location |
| 8 | Vaanik | https://vaanik.ai/about | Verified: Noida AI agents for Indian businesses | Verified: Prabhat Kumar, Founder | DayBox, Blinkit, Zupee, TradeX, Calibo, Dream11, Leaf stated | Verified; added Noida location |
| 9 | The Next Door AI | http://thenextdoorai.com/about | Verified: Dehradun/Patna enterprise AI | Verified: Kundan Kumar Founder/CEO; Mrinal Anand Co-Founder/COO/Director | BYJU'S origin, enterprise scale stated | Verified |
| 10 | LineupX | https://www.lineupx.com/about | Verified: Mumbai career-services network | Verified: Faiz Sirkhot Founder/CEO, Arbaz Khan Cofounder/CTO | No extra experience claims | Verified |
| 11 | Board Infinity | https://www.boardinfinity.com/about/ | Verified: Navi Mumbai career-first L&D ecosystem | Verified: Sumesh R Nair co-founder/CEO, Abhay Gupta co-founder/COO | PwC US Advisory; HomeTown; Express Painters stated | Verified; added Navi Mumbai location |
| 12 | Anedco | https://anedco.in/about | Verified: AI-enabled career clarity company | Verified: Rahul Anand and Sushmita Roy, Founding Partners | IIM Ahmedabad/BIT Mesra, Bfactory; SCMHRD, Sony Pictures, TMRW stated | Verified |
| 13 | EduBild | https://job.edubild.com/about | Verified: education/HR-tech AI employability platform | Verified: Saksham Gupta, Founder & CEO | Kamtech, Fluc GmbH, Germany education stated | Verified |
| 14 | Tallento.ai | https://tallento.ai/about | Verified: Jaipur AI hiring platform for educators | Verified: Sandeep Boora Founder/CEO, Tushar Saraf Co-Founder | No extra claims | Verified |
| 15 | VidyaShift | https://www.vidyashift.com/about | Verified: Mumbai learning-to-employment AI company | Verified: Gaurav Shitak Founder/CEO, Kailash Sati Co-founder | Domain descriptors only | Verified; added Mumbai location |

## Summary

- **Verified startups:** 15 / 15.
- **Verified founders:** 26 / 26 (all named roles matched the cited page or site bundle).
- **Unsupported claims removed:** 1 — Primetrace `stage: growth` (an inference from user numbers, not a source statement).
- **Claims corrected:** Sign3 Amit Chahal role → `Co-founder & Chief Data Officer`.
- **Missing information deliberately left null:** stages for all but explicitly sourced records; locations for Anedco and EduBild (the pages do not state one); sectors remain descriptive, not invented.
- **Email evidence counts (corrected 2026-12-06):** 2 stored `source_confirmed` candidates. An earlier draft stored 0 even though Qubera's official site publishes its founders' addresses; that omission is corrected here. The Qubera blog article `https://qubera.club/blog/chatbot-financial-advisors-india-trust` (by Abhay Arya) was re-inspected, and both addresses were verified in Qubera's official structured data/author profile: `abhay@qubera.club` (published as a `mailto:` on `https://qubera.club/authors/abhay`) and `siddharth@qubera.club`, matching founders Abhay Arya (Co-founder & CTO) and Siddharth Uttam (Co-founder & CEO). Both are stored once, idempotently, with the author-profile page as a separate `EvidenceSource` (16 distinct sources total). They are **source-backed only — not mailbox-verified and not deliverability-tested, and no email was sent to them**. All other founders: no address is published on the sources used, so none is stored or guessed. Syntax/MX checks were not used as evidence for any candidate.

No source required bypassing access controls or payment; all were public official pages. No proprietary implementation or assets were copied.
