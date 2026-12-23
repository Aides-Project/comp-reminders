# Reminders

Choose **Aides reminders** for workspace records or **Apple Reminders** for one writable system list. The two views have separate permissions. Selecting a source never copies a reminder or schedules an alert in the other source.

Version 1.1.0 requires Aides 0.8.1, the Apple host capability v1, schema 1 and presentation 4. Production installations use the signed official catalog. Aides 0.8.0 users can continue with 1.0.0. The existing Aides dataset, local connector and local view keep their IDs and record format. No migration is needed.

## Aides reminders

Choose a dataset in the current Area. Grant list access to read it. Save and delete require separate permission and review. Choose the date, time and IANA time zone. A due rule needs approval, a destination and a running workspace host. Only pending records qualify. Mark reminders as done or cancelled to stop future notices. The workspace retains the dataset on removal.

Read the dataset revision and record version before editing. On conflict, reload and compare the record before submitting another change. Agent access requires its own grant.

## Apple Reminders

1. Enable the Apple Reminders connector for this Area. Select the target Mac and grant only the operations you need. Allow Reminders access on that Mac and select a writable list. Check the account, device and list even when names match.
2. Open the Apple Reminders view. It loads pending items by default. Choose Done or All to include completed items. Search titles or change the filters and reload. For more than 50 matches, enter the next offset shown below the results and reload. Reset the offset to zero for a new search.
3. Choose **New Apple reminder** or expand a row to check current details, change the title and priority, set the schedule, complete, reopen or delete. Review the selected destination and change before approval. Changes may sync to other devices or be visible to collaborators. Completing a repeating reminder can create another occurrence. Deletion may affect later occurrences.
4. Apple Reminders handles system alerts. This connector has no local dataset, Aides notification rule or background caller. Removing its binding leaves the original list in Apple Reminders.

Leave the date, time and zone blank for an unscheduled reminder. For a date only, use YYYY-MM-DD. For a timed reminder also enter HH:mm and a zone such as Asia/Shanghai or UTC. The host rejects ambiguous or missing daylight-saving times. Priority runs from 1 (highest) to 9 (lowest), with 0 for none.

Use a fixed RFC 3339 instant for a single alert, or enter minutes before a timed due date. Zero means at the due time and −1 disables relative alerts. Clear the fixed instant and set minutes to −1 to remove the alert. Repeats need a date. Choose daily, weekly, monthly or yearly and an interval of 1–365. Use interval 1 when repetition is off. Repeating alerts must use minutes. Edit complex schedules in Apple Reminders.

Every change to an existing item carries the observed identifier, revision and original title. If the grant expires, the Mac goes offline or the list becomes unavailable, restore access to the chosen list and reload. Check the receipt and current record before retrying an uncertain change. Never use another account, list or Aides dataset as a fallback.

## Reproduce the development checks

Use Node 24.12 or later. Set `TOOLS` to a reviewed checkout of [Aides components](https://github.com/Aides-Project/components) that includes the Apple v1 route table. Both workflow pins must point at that reviewed revision before publication.

~~~sh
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
node "$TOOLS/cli/index.mts" verify dist/reminders-1.1.0.zip dist/reminders-1.1.0.zip.sha256
~~~

With `AIDES_DEBUG_SERVER` pointing to a disposable debug server, run the [isolated installation](https://github.com/Aides-Project/components/blob/main/docs/development.md#reproduce-an-isolated-installation) below. Optionally append a verified 1.0.0 ZIP to rehearse an upgrade. The read fixture only accesses a synthetic Aides dataset.

~~~sh
node "$TOOLS/cli/isolated.mts" dist/reminders-1.1.0.zip test/isolated.json
~~~

Set `AIDES_DESKTOP` to an isolated debug build. Repeat both previews for en and zh-Hans in the normal, empty, denied and error states. Close each preview to continue.

~~~sh
node "$TOOLS/cli/index.mts" preview component views/reminders.json normal test/preview.json en
node "$TOOLS/cli/index.mts" preview component views/apple-reminders.json normal test/apple-preview.json zh-Hans
~~~

Previews use synthetic data. Test real permissions and write receipts separately with a dedicated test account and disposable lists. Verify identical local and iCloud list names, revocation, a read-only or removed list, a changed record, an interrupted write and a recurring reminder. Check that only the selected list changes and Aides does not send a second notification.
