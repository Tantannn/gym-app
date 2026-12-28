import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

const download = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Later, not now: some browsers start reading the blob after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Web: a normal download. Android: the WebView can't download, so the share sheet (Drive, email…). False = sheet closed. */
export const saveTextFile = async (name: string, text: string): Promise<boolean> => {
  if (!Capacitor.isNativePlatform()) {
    download(name, text)
    return true
  }
  const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
  try {
    await Share.share({ files: [uri] })
    return true
  } catch (err) {
    // The plugin has no error code for this, only the message.
    if (err instanceof Error && err.message === 'Share canceled') return false
    throw err
  }
}
