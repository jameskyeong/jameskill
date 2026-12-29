# One name: the plugin namespace becomes `jameskill`

ADR 0012 shortened the namespace to `jsk` because `/mekaknight:powertasking` was long and seven commands carried the prefix. ADR 0013 then moved the repo, marketplace and package to `jameskill`, and ADR 0016 left a single skill. What remained was a second name that explained nothing: someone who adds the `jameskill` marketplace has to know that the plugin inside it is called `jsk`.

## Decision

The plugin is `jameskill` everywhere: `plugin.json`, both marketplace manifests, the README and CONTEXT.md. The skill is `/jameskill:develop` in Claude Code and `$jameskill:develop` in Codex. This replaces the namespace decision in ADR 0012.

`.claude-plugin/marketplace.json` gains `"renames": { "jsk": "jameskill" }`, so Claude Code moves an existing install to the new name on update. The map is append-only history: a later rename adds an entry and leaves this one in place.

## Considered options

1. **Keep `jsk` and set a display name.** No migration, but commands and install ids still show the abbreviation.
2. **Rename to `jameskill`** (chosen). Six more characters in the full form. Claude Code also accepts plain `/develop`, so the full form is rarely typed there.

## Consequences

- `/jsk:develop` and `$jsk:develop` stop working. Breaking under the versioning policy: commit prefix `feat!:`, version 3.0.0.
- No rename mechanism was found for Codex marketplaces, so Codex users remove `jsk` and add `jameskill`.
- 1.x installs were already named `jameskill`. Updating one now lands on 3.x directly, where the skills of 1.x no longer exist.
- Earlier ADRs and plans keep `jsk`, as records of their time.
