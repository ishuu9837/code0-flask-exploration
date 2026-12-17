# Code0 × Flask · When does a request skip the view?

This is the verification code for a Code0 product assessment. The original framework is [pallets/flask](https://github.com/pallets/flask/tree/49943b5a94413a530761350f04e896f76e8d620e). This repository contains an independent probe and a runner for four upstream tests. No edits to Flask or Code0 are required.

## The question

Can a hook return an empty string, skip the route and still run the after hook? Code0 Chat predicted yes. The existing [early-return test](https://github.com/pallets/flask/blob/49943b5a94413a530761350f04e896f76e8d620e/tests/test_basic.py#L736-L760) uses a nonempty string. The additional probe exercises the empty-string case directly.

## Reproduce

Use Git and Python 3.12. These commands run from the root of this repository in a POSIX shell. Use a fresh directory for the Flask checkout.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
git clone --no-checkout https://github.com/pallets/flask.git flask
git -C flask checkout --detach 49943b5a94413a530761350f04e896f76e8d620e
.venv/bin/python verify.py flask
```

If you already have a clean checkout at that commit, pass its path to `verify.py`. The runner checks the revision, sets the local source directory on the Python import path, and runs only the selected tests and probe. It exits with an error if any check fails.

## Observed results

Four focused tests passed for dispatch, early return, routing errors and callback ordering. The probe registers two before hooks, a route and an after hook. Only the first hook's return value varies.

| First return | HTTP | Response body | Observed order |
| --- | --- | --- | --- |
| `None` | 200 | `view` | first → later → view → after |
| `""` | 200 | empty | first → after |
| `"hello"` | 200 | `hello` | first → after |

[Flask checks identity with None](https://github.com/pallets/flask/blob/49943b5a94413a530761350f04e896f76e8d620e/src/flask/app.py#L1049-L1054). A truthiness check would misclassify the empty string. All three responses were successful, so the status alone cannot tell a reviewer whether the view ran.

These checks cover ordinary request processing at the pinned revision. They do not exercise every exception path or the full upstream CI matrix.

## Interactive case study

[Website source](docs/) · [Read the report](docs/downloads/Y-Eswar-Code0-Flask.pdf) · [Download the complete study](docs/downloads/Code0-Flask-Submission.zip)

The site in [docs](docs/) replays the three observed responses. It includes the original workspace captures, five findings, a sortable list of twelve opportunities, three proposals and the Branch Evidence PRD. The proposed UI and pilot targets are identified separately from the observed results.

To preview locally, run `python3 -m http.server 8000 --directory docs` from the repository root and visit http://localhost:8000/. The site uses self-hosted fonts, HTML, CSS and plain JavaScript.

### Deploy on Vercel

Import `main` with **Root Directory** set to the repository root (`./`). [vercel.json](vercel.json) selects **Other**, skips installation and build commands, and publishes only `docs/`. The Python files at the root are for the local Flask checks. The website needs no Python runtime or environment variables.

### Attribution

The Frigga wordmark and Marketplace capture were provided for this case study. The CodeZero icon is from the installed extension. The project is an independent evaluation. Manrope and JetBrains Mono are distributed under the SIL Open Font License. See [font licenses](docs/fonts).
