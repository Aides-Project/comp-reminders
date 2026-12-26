# Reminders

## Overview

Reminders keeps deadlines in an Aides Area. Each reminder has its own date,
time and time zone, so you can schedule a call in London while working in
Shanghai. The published version (1.0.0) stores records in your workspace and
does not access Apple Reminders.

## Features

- Create, reschedule and delete reminders in a native view available in English and Simplified Chinese.
- Review the time zone alongside each due time. Select a row to see or edit its details.
- Receive notices for **Pending** reminders when a due rule is active.
- Mark a reminder **Done** or **Cancelled** to stop future notices and keep the record.

## Getting started

1. Install Reminders from the signed official catalog in Aides. Add it to an Area and choose a dedicated dataset.
2. Allow the view to list and save records. Open **Reminders** and choose **New reminder**.
3. Enter a title, date and time. Check the **IANA time zone** field, which starts at `UTC`. Leave the status at **Pending**, choose **Save** and review the change.
4. To receive notices, select a receiving device and approve a due rule for the dataset. Keep the workspace host running.

## Examples

To review optics at 3 pm London time, enter **Review optics**, choose
29 February 2028, set the time to `15:00` and enter `Europe/London`.
After saving, check that the row shows the expected time and zone.

If your study session moves to 4 pm, open the same row, change the time to
`16:00` and save. After studying, set the status to **Done** and save again.

## Requirements

Reminders 1.0.0 requires Aides 0.8.0 or later. No separate account or external
service is required. For notices, allow notifications on the receiving device.
Check automation status if a notice does not arrive.

## Permissions

Grant **list** to read the selected dataset. Grant **save** to create or edit
records and **delete** only if you need to remove them. Review each change.
Agent access and the automatic check for due reminders require separate grants.
Removing the component leaves the dataset in the workspace.

Changes use the dataset revision and the version of the record you opened.
If someone else edits it, reload and compare the latest details before saving.
After an interrupted change, check the receipt and current record before retrying.

## Development

### Chat summaries in the 1.2.0 development build

Ask “Which pending Aides reminders are due today?” or “Show my pending
Apple reminders for the selected list.” Grant the Agent access to list
only the intended source. Each authorized result has its own read-only
summary showing the title, due date, time, time zone and status. An Apple
reminder can have just a date or no schedule. A blank time never means
midnight. Matching titles across sources can refer to different reminders.

To complete or reopen a reminder, open its original view, check the
dataset or the Mac, account and list, then verify the current item before
approving the change. If the result has expired or access has changed,
check the original connection and request a fresh list. Opening a chat
summary never schedules an alert or copies a record.

### Apple Reminders in the development build

The 1.2.0 candidate requires Aides 0.8.3, chatSummary v1, Apple host capability v1,
schema 1 and presentation 4. Its **Aides reminders** view keeps the local
connector, view and dataset IDs, record format and approved due rule. No data
migration is needed. The separate **Apple Reminders** view uses a writable
system list. Each view needs its own permissions. Switching views never copies
reminders or schedules alerts in the other source.

1. Enable the Apple Reminders connector for this Area. Select the target Mac and grant only the operations you need. Allow Reminders access on that Mac and select a writable list. Check the account, device and list even when names match.
2. Open the Apple Reminders view. It loads pending items by default. Choose Done or All to include completed items. Search titles or change the filters and reload. For more than 50 matches, enter the next offset shown below the results and reload. Reset the offset to zero for a new search.
3. Choose **New Apple reminder** or expand a row to check current details, change the title and priority, set the schedule, complete, reopen or delete. Review the selected destination and change before approval. Changes may sync to other devices or be visible to collaborators. Completing a repeating reminder can create another occurrence. Deletion may affect later occurrences.
4. Apple Reminders handles system alerts. This connector has no local dataset, Aides notification rule or background caller. Removing its binding leaves the original list in Apple Reminders.

Leave the date, time and zone blank for an unscheduled reminder. For a date only, use YYYY-MM-DD. For a timed reminder also enter HH:mm and a zone such as Asia/Shanghai or UTC. The host rejects ambiguous or missing daylight-saving times. Priority runs from 1 (highest) to 9 (lowest), with 0 for none.

Use a fixed RFC 3339 instant for a single alert, or enter minutes before a timed due date. Zero means at the due time and −1 disables relative alerts. Clear the fixed instant and set minutes to −1 to remove the alert. Repeats need a date. Choose daily, weekly, monthly or yearly and an interval of 1–365. Use interval 1 when repetition is off. Repeating alerts must use minutes. Edit complex schedules in Apple Reminders.

Every change to an existing item carries the observed identifier, revision and original title. If the grant expires, the Mac goes offline or the list becomes unavailable, restore access to the chosen list and reload. Check the receipt and current record before retrying an uncertain change. Never use another account, list or Aides dataset as a fallback.

### Reproduce the development checks

Use Node 24.12 or later. Set `TOOLS` to a reviewed checkout of [Aides components](https://github.com/Aides-Project/components) that supports Apple v1 and chatSummary v1. The published workflow pin predates chat summaries. For local testing use the reviewed development checkout. Update the workflow pins together only after the tools are published.

~~~sh
export TOOLS="${TOOLS:-$PWD/../components}"
export AIDES_COMPONENT_CLI="$TOOLS/cli/index.mts"
node "$TOOLS/cli/index.mts" inspect
node "$TOOLS/cli/index.mts" validate
node "$TOOLS/cli/index.mts" locales
node "$TOOLS/cli/index.mts" test
for file in test/fixtures/contracts*.json
do
  node "$TOOLS/cli/index.mts" test component "$file"
done
node --test test/*.test.mjs
node "$TOOLS/cli/index.mts" package
node "$TOOLS/cli/index.mts" verify dist/reminders-1.2.0.zip dist/reminders-1.2.0.zip.sha256
~~~

With `AIDES_DEBUG_SERVER` pointing to a disposable debug server, run the [isolated installation](https://github.com/Aides-Project/components/blob/828107a216a45b46ed651277db66817246dd186d/docs/development.md#reproduce-an-isolated-installation) below. Optionally append a verified 1.0.0 ZIP to rehearse an upgrade. The read fixture only accesses a synthetic Aides dataset.

~~~sh
node "$TOOLS/cli/isolated.mts" dist/reminders-1.2.0.zip test/isolated.json
~~~

Set `AIDES_DESKTOP` to an isolated debug build. Repeat both previews for en and zh-Hans in the normal, empty, denied and error states. Close each preview to continue.

~~~sh
node "$TOOLS/cli/index.mts" preview component views/reminders.json normal test/preview.json en
node "$TOOLS/cli/index.mts" preview component views/apple-reminders.json normal test/apple-preview.json zh-Hans
~~~

Previews use synthetic data. Test real permissions and write receipts separately with a dedicated test account and disposable lists. Verify identical local and iCloud list names, revocation, a read-only or removed list, a changed record, an interrupted write and a recurring reminder. Check that only the selected list changes and Aides does not send a second notification.

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md).
Include synthetic regression cases and document permission or compatibility
changes in the [changelog](CHANGELOG.md). Keep generated archives out of Git.
GitHub Releases document official versions. Install official components only
through the signed Aides catalog.

## License

[MIT](LICENSE). Keep the copyright and permission notice with copies.
