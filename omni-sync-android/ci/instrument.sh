#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../android"
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb install -r -t app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w -r com.omnisync.test/androidx.test.runner.AndroidJUnitRunner > instrumentation.log
tail -12 instrumentation.log
grep -Fq 'OK (500 tests)' instrumentation.log
