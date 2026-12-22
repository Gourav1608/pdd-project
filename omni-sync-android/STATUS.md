# Android and FastAPI test scope

The debug app uses Android API 34 for compilation and the emulator host alias 10.0.2.2 for its local API on port 8000. The Compose launcher includes dashboard, accounts, order history, kill switch, analytics and display settings. The older Hilt and Room screens remain outside the active source set. Use simulation data only.

The mobile workflow runs 500 pytest cases on Python 3.12 and 500 native instrumentation cases on an API 34 emulator. The latter exercise the production Retrofit client using a disposable in-memory server on port 8011. They verify status filters, pagination, quantities, symbols and exclusion of non-simulation records. These integration cases do not measure UI coverage or trading performance.

## Reproduce locally

Use JDK 17, Android SDK 34, one running emulator, Python 3.12 and Node.js with ExcelJS available. Run commands from the Android repository root in Bash. Install backend dependencies in an isolated virtual environment.

1. Run `python -m pip install -r backend/requirements.txt`.
2. Run `(cd backend && python -m pytest -q --junitxml=api-results.xml)`.
3. Start `python backend/emulator_fixture.py` in another terminal. Stop it after testing.
4. Run `(cd android && bash gradlew :app:assembleDebug :app:assembleDebugAndroidTest)` and then `bash ci/instrument.sh`.
5. Run `python ci/results.py && node ci/excel.cjs`. Both Excel files are under test-results. Missing, failed, skipped or duplicate cases fail the report check.

For the interactive simulation app, run the FastAPI service separately on port 8000. Existing databases require migration 0002 for persistent kill-switch resets. The web MongoDB store is independent.
