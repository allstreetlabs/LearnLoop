# Attended HQ preflight result — November 28, 2026

Provenance: Sam pasted the filtered output from the prepared read-only sudo command into the LearnLoop build chat. This is operator-reported host evidence, not a command independently rerun by this lane. The command reported completion with no changes applied.

| Check | Reported result |
| --- | --- |
| Existing Caddyfile SHA256 | `6ff570e50e26c9ef9a53803c5a9194ccf2d08c4b662a0dc3e1399906f72486c7` — matches reviewed base |
| Combined in-memory candidate parses | `True` |
| Combined candidate SHA256 | `1537ec36e67bdf60c1491ced224361d04c7433cfb60f97b26c56c326e59c01c7` |
| HTTP server access-log configuration | `srv0`, `False` |
| Existing backup helper SHA256 | `3f2a45f8c34078f7ee953eba5775ad4274cbbcdcac0da62beac1239dbcf3ccd6` — matches reviewed helper |

Declared capture paths emitted by the filtered helper-source check:

- `/var/lib/agentichq-connector-sqlite/product-pilot-v1.db`
- `/var/lib/agentichq-hq-sqlite/dev.db`
- `/etc/agentichq-connector-discovery/product-pilot-v1/policy.json`
- `/opt/agentichq/app/.env`
- `/etc/caddy/Caddyfile`

No credential values or learner contents were emitted. No retention constants were printed; this does not establish the actual retention settings. LearnLoop inclusion remains unimplemented and requires HQ-owner review.

The attended adaptation gate is complete. The earlier unprivileged import-resolution failure is superseded for this exact root-context candidate parse; its original cause is not established. Adaptation is not full Caddy validation/provisioning, live TLS, a service installation, a backup audit or deployment approval. Recheck the live base hash and validate the complete candidate immediately before any approved proxy change. The access-log observation is limited to the adapted server configuration and does not prove all host logs are absent.

Outstanding: HQ operational lineage reconciliation; separately reviewed additive encrypted-backup scope/config/schedule/retention/recovery owner and independent key custody; final deployment/cutover approval; off-host restore acceptance and real Google/Android/PC/native-file acceptance at rollout. No host, service, DNS, provider, backup scope or job changes are authorized by this receipt. Immutable app artifact source remains `1ff42455a178164cc72eca59a561df735f583bbf`.
