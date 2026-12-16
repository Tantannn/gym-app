import { Capacitor, registerPlugin } from '@capacitor/core'
import { FirebaseError } from 'firebase/app'
import {
  GoogleAuthProvider,
  linkWithCredential,
  linkWithPopup,
  signInWithCredential,
  signInWithPopup,
  updateProfile,
  type User,
  type UserCredential,
} from 'firebase/auth'
import { auth } from '@/core/firestore/firebase'
import { authErrorMessage } from './authErrors'
import { refreshAuthUser } from './useAuthUser'

// App-local native plugin: android/app/src/main/java/com/nmtan/gym/GoogleSignInPlugin.java
type GoogleSignInPlugin = { signIn: (opts: { serverClientId: string }) => Promise<{ idToken: string }> }
const native = registerPlugin<GoogleSignInPlugin>('GoogleSignIn')

export type GoogleResult = { readonly ok: true } | { readonly ok: false; readonly cancelled: boolean; readonly message: string }

const CANCEL_CODES = new Set(['CANCELLED', 'auth/popup-closed-by-user', 'auth/cancelled-popup-request'])

const errorText = (err: unknown) => (err instanceof FirebaseError ? authErrorMessage(err) : String(err))

const failure = (err: unknown): GoogleResult => {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String(err.code) : ''
  const cancelled = CANCEL_CODES.has(code)
  return { ok: false, cancelled, message: cancelled ? '' : errorText(err) }
}

/** Android: the native account picker; web: Google's popup. */
const nativeCredential = async () => {
  const { idToken } = await native.signIn({ serverClientId: import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID ?? '' })
  return GoogleAuthProvider.credential(idToken)
}

/** Linking or signing in doesn't fill the account's own photo/name when it already exists: copy Google's. */
const adoptGoogleProfile = async (user: User) => {
  const google = user.providerData.find((p) => p.providerId === GoogleAuthProvider.PROVIDER_ID)
  if (!google || (user.photoURL && user.displayName)) return
  await updateProfile(user, { photoURL: user.photoURL ?? google.photoURL, displayName: user.displayName ?? google.displayName })
  refreshAuthUser()
}

const run = async (action: () => Promise<UserCredential>): Promise<GoogleResult> => {
  try {
    const { user } = await action()
    await adoptGoogleProfile(user)
    return { ok: true }
  } catch (err) {
    return failure(err)
  }
}

const isNative = Capacitor.isNativePlatform()

/** Login page: signs in (or up) with Google. */
export const signInWithGoogle = (): Promise<GoogleResult> =>
  run(async () => (isNative ? signInWithCredential(auth, await nativeCredential()) : signInWithPopup(auth, new GoogleAuthProvider())))

/** Signed in with email: adds Google to the same account, so its data and uid stay. */
export const linkGoogle = (user: User): Promise<GoogleResult> =>
  run(async () => (isNative ? linkWithCredential(user, await nativeCredential()) : linkWithPopup(user, new GoogleAuthProvider())))

export const hasGoogle = (user: User): boolean =>
  user.providerData.some((p) => p.providerId === GoogleAuthProvider.PROVIDER_ID)

/** Account photo, else the linked Google one (accounts linked before the copy above). */
export const avatarUrl = (user: User): string | null =>
  user.photoURL ?? user.providerData.find((p) => p.photoURL)?.photoURL ?? null
