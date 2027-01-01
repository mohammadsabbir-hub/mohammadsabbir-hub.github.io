# Backend integration boundary

The frontend intentionally contains no publishing secrets. A production Worker should implement the identity callback, project authorization, content persistence, signed asset uploads and provisioning. No endpoint is wired into the demo frontend yet. Add endpoints only after selecting the identity provider, database and hosting/provisioning provider. See `../docs/ARCHITECTURE.md` for required security invariants.
