import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { Dumbbell } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { APP_VERSION_LABEL } from '@/core/appVersion'
import { auth } from '@/core/firestore/firebase'
import { useTranslation } from '@/core/i18n'
import { UpdateRow } from '@/core/update/UpdateRow'
import { Button } from '@/ui'
import { authErrorMessage } from './authErrors'
import { signInWithGoogle } from './googleSignIn'

type Mode = 'signIn' | 'signUp'

const INPUT = 'h-11 w-full rounded-lg border border-line bg-bg px-3 outline-none focus:border-accent'

export const LoginPage = () => {
  const { t } = useTranslation()

  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const fn = mode === 'signIn' ? signInWithEmailAndPassword : createUserWithEmailAndPassword
      await fn(auth, email.trim(), password)
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const google = async () => {
    setBusy(true)
    setError(null)
    const result = await signInWithGoogle()
    setBusy(false)
    if (!result.ok && !result.cancelled) setError(result.message)
  }

  const submitLabel = mode === 'signIn' ? t('app.login.signIn') : t('app.login.signUp')

  return (
    <main className="pt-safe pb-safe flex min-h-full flex-col items-center p-4">
      {/* Equal space above and below keeps the form centred, so it stays put when the notice arrives. */}
      <div className="w-full max-w-sm grow basis-0 py-4 text-sm">
        <UpdateRow />
      </div>
      <form onSubmit={(e) => void submit(e)} className="w-full max-w-sm space-y-4 rounded-2xl bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xl font-semibold">
          <Dumbbell className="text-accent" aria-hidden /> Gym
        </div>
        <h1 className="text-lg">{mode === 'signIn' ? t('app.login.signIn') : t('app.login.createAccount')}</h1>
        <label className="block space-y-1">
          <span className="text-sm text-muted">{t('app.login.email')}</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-muted">{t('app.login.password')}</span>
          <input
            type="password"
            autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={INPUT}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <Button
          submit
          variant="primary"
          disabled={busy}
          className="w-full"
        >
          {busy ? t('app.login.pleaseWait') : submitLabel}
        </Button>
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => void google()}
          className="w-full"
        >
          {t('app.login.google')}
        </Button>
        <Button
          variant="ghost"
          onClick={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
          className="w-full text-sm"
        >
          {mode === 'signIn' ? t('app.login.toSignUp') : t('app.login.toSignIn')}
        </Button>
      </form>
      <div className="flex grow basis-0 items-end py-4">
        <p className="text-xs text-muted">{t('settings.dataSync.version', { version: APP_VERSION_LABEL })}</p>
      </div>
    </main>
  )
}
