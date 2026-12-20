package com.nmtan.gym;

import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.util.Log;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;

/**
 * Foreground service held for the whole workout, showing WorkoutNotificationPlugin's notification.
 * Without it, phones like Xiaomi (HyperOS) freeze the app once the screen is off: the rest bar stops
 * moving, button taps and the rest-end vibration wait until the app is opened again.
 */
public class WorkoutService extends Service {

    private static final String TAG = "WorkoutService";
    /** Handed over by start(); read in onStartCommand on the same (main) thread. */
    private static Notification pending;
    private static int pendingId;

    /** Returns false when Android refuses (e.g. started while the app is in the background). */
    static boolean start(Context ctx, int notificationId, Notification notification) {
        pending = notification;
        pendingId = notificationId;
        try {
            ContextCompat.startForegroundService(ctx, new Intent(ctx, WorkoutService.class));
            return true;
        } catch (RuntimeException e) {
            Log.w(TAG, "foreground service not started", e);
            return false;
        }
    }

    static void stop(Context ctx) {
        pending = null;
        ctx.stopService(new Intent(ctx, WorkoutService.class));
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification n = pending;
        if (n == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE : 0;
        try {
            ServiceCompat.startForeground(this, pendingId, n, type);
        } catch (RuntimeException e) {
            Log.w(TAG, "startForeground refused", e);
            stopSelf();
        }
        // Not sticky: after a process kill the workout's JS is gone, so there's nothing to show.
        return START_NOT_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
