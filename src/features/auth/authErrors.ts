import { FirebaseError } from 'firebase/app'
import { t, type Translation } from '@/core/i18n'

type AuthErrorKey = keyof Translation['app']['authErrors']

const MESSAGES: Record<string, AuthErrorKey> = {
  'auth/invalid-credential': 'invalidCredential',
  'auth/invalid-email': 'invalidEmail',
  'auth/email-already-in-use': 'emailInUse',
  'auth/weak-password': 'weakPassword',
  'auth/network-request-failed': 'network',
  'auth/operation-not-allowed': 'notAllowed',
  'auth/too-many-requests': 'tooManyRequests',
  'auth/credential-already-in-use': 'credentialInUse',
  'auth/provider-already-linked': 'alreadyLinked',
  'auth/account-exists-with-different-credential': 'existsWithOther',
  'auth/popup-blocked': 'popupBlocked',
}

/** Translated when called, so the message follows the current language. */
export const authErrorMessage = (err: unknown): string => {
  if (!(err instanceof FirebaseError)) return t('app.authErrors.unknown')
  const key = MESSAGES[err.code]
  return key ? t(`app.authErrors.${key}`) : err.message
}
