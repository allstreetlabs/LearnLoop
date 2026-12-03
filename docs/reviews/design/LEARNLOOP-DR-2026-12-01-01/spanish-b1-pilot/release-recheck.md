# B1 pilot independent release recheck

On December 3, Design Review checked application source `df4759762c8044dd978a0545106fc603003e23c7` against the selected CF-01 change, the clean-format reference and course content `e5c7a98153bcfe115981ba3d910143350ba7fb25`. The candidate passed. MVP Development received the result for Sam’s authorized live release.

| Check | Observation |
| --- | --- |
| Course shelf | A fresh fictional profile accessed the normal local library and imported the release manifest via preview/import. The shelf showed data centers, cybersecurity and B1 Spanish. Both technical courses opened to reading, followed by a choice with a plain-English question switch. |
| All Spanish modules | Inspected 144 rendered screens in 12 actual section plans. Each had three readings interleaved with three choices, one ordering activity and one match, followed by a fill-in and three spoken recalls. One of nine questions per module defaulted to writing. Both parts of each reading and choice had independent EN controls. Other prompts had one. |
| Correct fill, 390 CSS px | Completed *Conocernos en Bogotá*. Returned to a typed draft after navigating away and reloading. Comparison and checked feedback showed “Vivo en este barrio **desde** enero.” The source disclosure contained the earlier lesson example. |
| Missed fill, 320 CSS px | Completed *Salud y ejercicio*, entering a different word and marking it missed. Both views showed “Antes **nadaba** todos los sábados, pero ayer salí a caminar.” The gap stayed masked in EN before checking. The completed sentence remained available after reload until Continue. |
| Progress | In both rounds, accepted gap feedback left item stages, scheduling cards and last-recall fields unchanged. Editable tiles allowed removing a choice before Check. Matching and spoken recall completed. Each completed round showed 3/3 ideas recalled in history and 100% activity coverage on return to Sections. The missed guided fill and subsequent successful spoken recall were separately recorded. |
| Verification | Independent detached checkout, Node 24, fresh synthetic data, Chrome with phone-size viewports and 75/75 passing repository tests. |

CF-01 is closed for this implementation. Physical phone interaction and first-pass module duration await learner use. Live installation, provisioning and recovery have separate release evidence in the owning build lane.
