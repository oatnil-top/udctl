---
title: Delete a Task
sidebar_position: 5
---

# Delete a Task

Remove a task. Deleted tasks go to trash and can be restored.

## Who sees a deleted task, and who can act on it

- **Seeing it.** A deleted task is in the recycle bin of everyone who could read it
  before it was deleted: its owner, and the members of the group it is shared to
  (read-only `r` and read-write `rw` alike). Who deleted it does not matter.
- **Restoring or permanently deleting it.** Owner only. Every recycle-bin row and the
  deleted-task detail carry `can_restore` (`true` only for the owner). A group member
  who calls restore or permanent delete gets `404`, the same answer as for a task that
  does not exist.
- **Editing it.** Nobody, owner included, until it is restored. Every write on a
  deleted task (fields, metadata, notes, comments, links, schedule slots, attachments)
  answers `404 TASK_NOT_FOUND`.

## CLI

```bash
ud delete task a1b2c3d4
```

## curl

### Delete

```bash
curl -X DELETE https://your-server.com/todolist/{taskId} \
  -H "Authorization: Bearer $TOKEN"
```

### Restore from trash (owner only)

```bash
curl -X POST https://your-server.com/todolist/{taskId}/restore \
  -H "Authorization: Bearer $TOKEN"
```

### Permanently delete from trash (owner only)

```bash
curl -X DELETE https://your-server.com/todolist/deleted/{taskId} \
  -H "Authorization: Bearer $TOKEN"
```

### List deleted tasks

Every deleted task you can read, each with `can_restore`.

```bash
curl -X GET https://your-server.com/todolist/deleted \
  -H "Authorization: Bearer $TOKEN"
```

### One deleted task, with notes

```bash
curl -X GET https://your-server.com/todolist/deleted/{taskId} \
  -H "Authorization: Bearer $TOKEN"
```

### The whole recycle bin (tasks, agents, skills, files)

Paged, newest delete first; each row carries `kind` and `can_restore`.

```bash
curl -X GET "https://your-server.com/recycle-bin?kind=task&limit=50" \
  -H "Authorization: Bearer $TOKEN"
```
