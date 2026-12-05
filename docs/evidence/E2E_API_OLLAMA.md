# E2E API evidence

Generated: 2026-12-05T17:09:21.559Z

Mode observed: ollama_polished, template, ollama_polished, ollama_polished, ollama_polished, ollama_polished

| Step | Result |
| --- | --- |
| upload_real_resume_pdf | {"status":201,"fileBytes":167528,"proposedFactCount":14,"retainedFile":false,"piiLogged":false} |
| confirm_fact | {"status":200,"confirmed":true} |
| edit_fact | {"status":200,"hasDetail":true} |
| create_profile | {"status":201,"factCount":4} |
| discover | {"status":200,"startupCount":15,"founderCount":26} |
| rank | {"status":200,"rankedCount":10,"topScore":0.44999999999999996,"reasonsOnTop":3} |
| founder_profile | {"status":200,"hasExperienceField":true,"evidenceCount":1} |
| generate_draft | {"status":201,"mode":"ollama_polished","groundingCount":2,"bodyLength":507} |
| generate_more_drafts | {"attempts":5,"modes":"ollama_polished,template,ollama_polished,ollama_polished,ollama_polished,ollama_polished"} |
| edit_draft | {"status":200,"version":2} |
| preview_test_send | {"status":200,"sent":false,"mode":"preview"} |
| record_outreach_state | {"status":200,"type":"contacted"} |
| verify_timeline | {"status":200,"eventTypes":["contacted","drafted"]} |
