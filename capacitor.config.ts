import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.nmtan.gym',
  appName: 'Lift Log',
  webDir: 'dist',
  plugins: {
    // Also inject --safe-area-inset-* CSS vars: older WebViews report env(safe-area-inset-bottom) as 0.
    SystemBars: { insetsHandling: 'css' },
    LocalNotifications: { smallIcon: 'ic_stat_gym', iconColor: '#1a8cff' },
  },
}

export default config
