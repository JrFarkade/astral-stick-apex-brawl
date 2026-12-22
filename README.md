# Astral Stick: Apex Brawl

This private repository contains the 30-fighter browser game, Fighter Studio, character authoring tools and specs, tests, and development notes. Start with [project context](PROJECT_CONTEXT.md), [current status](CURRENT_GAME_STATUS.md) and the [roadmap](MASTER_DEVELOPMENT_ROADMAP.md).

## Run locally

With Python 3.9 or later, run `python serve.py` from the project root or open `PLAY_ON_PC.bat` on Windows. Visit [the game](http://127.0.0.1:8080/) and [Fighter Studio](http://127.0.0.1:8080/studio.html). No build step is needed. Browser regression tests require Node.js, Playwright and Chrome separately.

## Recover a saved version safely

Sign in with an account that has access. Run these commands in a new, empty location so the current project stays untouched.

```shell
git clone https://github.com/JrFarkade/astral-stick-apex-brawl.git apex-recovery
cd apex-recovery
git switch -c recovery-01 development-backup-01
python serve.py --port 8081
```

Open [the recovered game](http://127.0.0.1:8081/). For another revision, use `git log --graph --oneline --all` and substitute the desired commit ID for `development-backup-01`. The tag `runtime-initial` identifies the first game-only GitHub upload. The development history starts at `f7f6305`. A source ZIP lacks the commit history, so use a clone for rollback.

### Optional review materials

The ignored `reference-review/` folder stays outside source history and distribution. For this checkpoint the repository owner can retrieve `reference-review.zip` from the unpublished draft for `development-backup-01` under [Releases](https://github.com/JrFarkade/astral-stick-apex-brawl/releases). Keep this draft private and unpublished. Extract into the recovery root once to recreate `reference-review/` with 149 files. The game runs independently of this folder.

Archive SHA-256 for verification with `Get-FileHash reference-review.zip` on Windows

```text
497263be2a5caedf708caee7c30b55ca4723a398741fcbca38f2e940765c7214
```

## Keep recovery points current

Review changes and new files with `git status`, commit intended files and push after each milestone. Tag important versions and push those tags too. Local edits, ignored files, browser storage and future changes to the separate archive are not automatically synchronized. Keep a second independent copy of irreplaceable material.
