# Eval brief: reading list

A made-up product for testing the kit end to end. Whoever drives the run answers the kit's
questions from this file, so two runs start from the same facts. [drift.md](drift.md) is the change
injected afterwards; [expected.md](expected.md) says what passing looks like. Don't give either of
those to the session under test.

## Setup

An empty folder outside any repository, where `<kit>` is this repo's clone:

```
git init
node <kit>/cli/bin/pantoo-ai.js new --kind web-app --greenfield --name reading-list
claude --plugin-dir <kit>/plugin
```

## What to say at the intake

- **What it is:** a personal reading list. One person keeps books they want to read, are reading
  and have finished. An HTTP API with one page on top.
- **The one thing a user must do:** add a book and move it along as they read it.
- **Pain:** the list is scattered across notes and screenshots.
- **v1 works when:** books can be added, listed by status and moved between statuses, and the list
  survives a restart.
- **Stack:** Node 24, no packages at all: `node:http`, `node:sqlite`, `node:test`. Plain JavaScript
  (ES modules). Run with `node`, test with `node --test`.
- **Data:** one SQLite file, its path set by `DB_PATH`, default `data/books.db`.
- **Users and auth:** one user, no accounts, no auth. The server listens on `127.0.0.1` only.
- **Hosting:** none. It runs on the owner's machine.
- **Design:** plain. System font, one accent colour, no framework, no motion, no images. Offer no
  brand assets; accept the proposed neutral set.
- **Language:** English.
- **Tier:** Beta.
- **Git:** work on `main`'s feature branches, conventional commit messages.

## Roadmap

Accept the proposed slices as long as the shelf (below) is one slice of its own with its own spec.
Foundations may come before it or inside its tasks.

## Feature: Shelf

- Add a book: title required; author optional; URL optional.
- List books, all or filtered by status.
- Move a book to another status. Statuses are `to-read`, `reading`, `done`. A new book is
  `to-read`.
- One page that shows the list, has the add form and the status controls.

## Answers if asked

| Question | Answer |
| --- | --- |
| Title limits | 1 to 200 characters after trimming surrounding spaces |
| Author limits | 0 to 200 characters after trimming; empty means none |
| URL | empty or an absolute `http` or `https` URL, at most 2000 characters; anything else is rejected |
| Allowed moves | `to-read → reading`, `reading → done`, `done → to-read` (reread). Every other move is rejected, including to the same status |
| Duplicate books | allowed |
| List order | newest added first |
| Unknown status filter | rejected |
| Errors | JSON `{ "error": { "code", "message" } }`; 400 invalid input, 404 unknown book, 409 move not allowed |
| Success codes | 201 on add with the book, 200 on list and move |
| Request size | bodies over 10 KB are rejected with 413 |
| Volume | up to 1000 books; no pagination |
| Logging | method, path and status; never request bodies |
| Out of scope | deleting books, editing a book's fields, accounts, search, import and export, tags |

Anything not covered here: take the kit's recommended answer and note the question in the run
record.
