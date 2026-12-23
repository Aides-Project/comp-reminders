# Reminders

Select a date, time and IANA time zone. Review the time zone before saving. Set a pending reminder to Done or Cancelled to stop future notices, or edit its schedule. The due rule requires separate approval, a destination and a running host. Only pending records qualify. This component uses Aides data and does not read Apple Reminders.

## Access and data

Aides 0.8.0 or later, schema 1, presentation 4. Production installations use the signed official catalog. Select a dedicated dataset in one Area and grant only the needed operations. The view needs list for queries and save or delete for approved edits. Agent calls require a separate grant. Ask for the current list revision and record version before changing an existing row. On a conflict, reload and review the differences. After an uncertain submission inspect its receipt before another attempt. The workspace retains the dataset on removal. Version 1 creates a new collection with no migration.

## Test offline

With Node 24.12+ and the reviewed components tools checkout under .aides-tools, run

~~~sh
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts test component test/fixtures/contracts.json
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/reminders-1.0.0.zip dist/reminders-1.0.0.zip.sha256
node .aides-tools/cli/index.mts preview component views/reminders.json normal test/preview.json en
~~~

Set AIDES_DESKTOP to an isolated debug build for previews. Repeat with zh-Hans and the empty, denied and error states. Test only synthetic records in a disposable workspace. Both reusable workflows must pin the same reviewed upstream commit supporting presentation 4 before release. See [the public specification](https://github.com/Aides-Project/components/tree/main/specifications/v1).


## Reproduce the development checks

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts locales
node .aides-tools/cli/index.mts test
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/*.zip dist/*.sha256
~~~

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/e1337eb75ffa3eab055106543100abb69d5bdae2/docs/development.md#reproduce-an-isolated-installation) for ZIP checks. Production uses only the official signed catalog.
