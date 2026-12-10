// Runs the Android Gradle wrapper by absolute path, so it works whatever shell npm uses
// (cmd with NoDefaultCurrentDirectoryInExePath set won't find `gradlew` in the current folder).
// Usage: node scripts/gradle.mjs assembleRelease
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const androidDir = join(import.meta.dirname, '..', 'android')
const isWindows = process.platform === 'win32'
const wrapper = join(androidDir, isWindows ? 'gradlew.bat' : 'gradlew')

if (!process.env.JAVA_HOME) {
  console.error('JAVA_HOME is not set. Point it at Android Studio\'s "jbr" folder and open a new terminal.')
  process.exit(1)
}
if (!existsSync(join(androidDir, 'keystore.properties'))) {
  console.warn('android/keystore.properties not found: this APK will be signed with the debug key (see README).')
}

const { status } = spawnSync(wrapper, process.argv.slice(2), { cwd: androidDir, stdio: 'inherit', shell: isWindows })
process.exit(status ?? 1)
