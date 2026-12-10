import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.nmtan.gym',
  appName: 'Lift Log',
  webDir: 'dist',
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_gym', iconColor: '#1a8cff' },
  },
}

export default config
