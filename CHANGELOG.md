# Changelog

## 1.2.0

### Added

- Show due dates, times, zones and status in separate read-only chat summaries for Aides and Apple reminders. Open the original view to review completion or reopening.
- Manage a selected Apple Reminders list in a separate native view in English and Simplified Chinese. Select a Mac, grant Reminders access on that Mac and choose a writable list.
- Search the selected list by title, filter by completion status and review changes to titles, priorities, due dates, alerts, recurrence and completion.

### Upgrade

- This development candidate requires Aides 0.8.3 with chat summary support.
- Apple Reminders handles alerts for its own lists. Existing Aides reminders keep their dataset, local editor and approved due rule without migration.

## 1.0.0

### Added

- Create and reschedule reminders by date, time and time zone in a native English or Simplified Chinese view.
- Select records in the chosen dataset and review changes against the version you opened.
- Use a separately approved due rule for pending reminders. Mark an item done or cancelled to stop future notices.
