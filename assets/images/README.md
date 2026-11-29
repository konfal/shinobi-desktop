# Images

Drop artwork here and run `npm run images`. The full guide is in `docs/ASSETS.md`;
what is still missing is listed in `docs/ASSET_COVERAGE.md`.

    assets/images/<folder>/<entity-id>/<role>[-<name>].webp
    folders: characters jutsu clans villages locations organizations events eras
    roles:   portrait hero thumbnail environment banner action transformation gallery

Every image needs a sidecar JSON with at least "licence" and "attribution",
or it is indexed as pending and never shown.
