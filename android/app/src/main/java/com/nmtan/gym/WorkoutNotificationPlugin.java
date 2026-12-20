package com.nmtan.gym;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.util.Log;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Ongoing "workout in progress" notification, shape decided in JS (alerts/workoutNotice.ts).
 * Two faces: resting (countdown, progress bar, Skip/-15s/+15s) and otherwise (set to do, Complete Set).
 * The switch at rest end and the bar's 1s ticks happen here, so JS needn't run in the background.
 * The rest-over sound is a separate LocalNotifications alarm (exact, fires in Doze).
 * All state is touched on the main thread only.
 */
@CapacitorPlugin(name = "WorkoutNotification")
public class WorkoutNotificationPlugin extends Plugin {

    private static final String TAG = "WorkoutNotification";
    // v1 was IMPORTANCE_LOW: filed under "Silent", which many phones hide on the lock screen.
    private static final String CHANNEL_ID = "workout_live_v2";
    private static final String RETIRED_CHANNEL_ID = "workout_live_v1";
    private static final int NOTIFICATION_ID = 2001;
    private static final String ACTION = "com.nmtan.gym.WORKOUT_ACTION";
    /** Exact alarm at rest end: Handler ticks stall in Doze, and the system chronometer would count below zero. */
    private static final String REST_END = "com.nmtan.gym.WORKOUT_REST_END";
    private static final int REST_END_REQUEST = 1;
    private static final String EXTRA_ID = "id";
    private static final int ACCENT = 0xFF1A8CFF;
    private static final int PHOTO_PX = 192;
    /** Where Capacitor puts the web app (public/ and the build) inside the APK. */
    private static final String WEB_ASSETS = "public/";
    private static final long TICK_MS = 1000;
    private static final long[] REST_END_VIBRATION = { 0, 200, 100, 200, 100, 200 };
    /** A rest that ended longer ago than this (app was frozen) doesn't buzz late. */
    private static final long LATE_VIBRATION_MS = 10_000;

    private static final class Action {

        final String id;
        final String label;

        Action(String id, String label) {
            this.id = id;
            this.label = label;
        }
    }

    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final Runnable tick = this::post;

    private BroadcastReceiver receiver;
    private boolean shown = false;
    private String title = "";
    private String body = "";
    private List<Action> actions = new ArrayList<>();
    private long restEndsAt = 0;
    private long restTotalMs = 0;
    private String restBody = "";
    private List<Action> restActions = new ArrayList<>();
    private String photoPath = null;
    private Bitmap photo = null;
    /** restEndsAt the alarm is set for; 0 = none. */
    private long alarmAt = 0;
    private boolean vibrateAtRestEnd = false;
    /** restEndsAt already buzzed for, so each rest vibrates once. */
    private long vibratedFor = 0;
    private boolean serviceStarted = false;

    @Override
    public void load() {
        // Normal importance so it lists with other notifications and on the lock screen, but never makes a sound:
        // the rest-over alert has its own channel for that.
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "Workout in progress", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setSound(null, null);
        channel.enableVibration(false);
        channel.setShowBadge(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        manager().createNotificationChannel(channel);
        manager().deleteNotificationChannel(RETIRED_CHANNEL_ID);

        receiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (REST_END.equals(intent.getAction())) {
                    alarmAt = 0;
                    post(); // runs on the main thread
                    return;
                }
                JSObject data = new JSObject();
                data.put("id", intent.getStringExtra(EXTRA_ID));
                // Retained until the JS listener is attached, so a tap right after launch isn't lost.
                notifyListeners("action", data, true);
            }
        };
        IntentFilter filter = new IntentFilter(ACTION);
        filter.addAction(REST_END);
        ContextCompat.registerReceiver(getContext(), receiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    @Override
    protected void handleOnDestroy() {
        main.removeCallbacks(tick);
        setRestEndAlarm(0);
        stopService();
        manager().cancel(NOTIFICATION_ID);
        if (receiver != null) getContext().unregisterReceiver(receiver);
        io.shutdownNow();
        super.handleOnDestroy();
    }

    @PluginMethod
    public void update(PluginCall call) {
        String nextTitle = call.getString("title", "");
        String nextBody = call.getString("body", "");
        List<Action> nextActions = parseActions(call.getArray("actions"));
        String nextPhoto = call.getString("photoPath");
        boolean nextVibrate = Boolean.TRUE.equals(call.getBoolean("vibrateAtRestEnd", false));
        JSObject rest = call.getObject("rest");
        long endsAt = rest == null ? 0 : rest.optLong("endsAt", 0);
        long totalMs = rest == null ? 0 : rest.optLong("totalSec", 0) * 1000;
        String nextRestBody = rest == null ? "" : rest.optString("body", "");
        List<Action> nextRestActions = rest == null ? new ArrayList<>() : parseActions(rest.optJSONArray("actions"));
        main.post(() -> {
            title = nextTitle;
            body = nextBody;
            actions = nextActions;
            restEndsAt = endsAt;
            restTotalMs = totalMs;
            restBody = nextRestBody;
            restActions = nextRestActions;
            vibrateAtRestEnd = nextVibrate;
            if (nextPhoto == null ? photoPath != null : !nextPhoto.equals(photoPath)) {
                photoPath = nextPhoto;
                photo = null;
                if (nextPhoto != null) loadPhoto(nextPhoto);
            }
            shown = true;
            post();
        });
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) {
        main.post(() -> {
            shown = false;
            main.removeCallbacks(tick);
            setRestEndAlarm(0);
            stopService();
            manager().cancel(NOTIFICATION_ID);
        });
        call.resolve();
    }

    private void post() {
        main.removeCallbacks(tick);
        if (!shown) return;
        Context ctx = getContext();
        long now = System.currentTimeMillis();
        long remainingMs = restEndsAt - now;
        boolean resting = remainingMs > 0;
        // Runs at the REST_END alarm or the last tick, whichever comes first; before the permission check
        // because vibrating needs no notification permission.
        if (!resting && restEndsAt > 0 && restEndsAt != vibratedFor) {
            vibratedFor = restEndsAt;
            if (vibrateAtRestEnd && -remainingMs < LATE_VIBRATION_MS) vibrateRestEnd(ctx);
        }
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            return;
        }

        setRestEndAlarm(resting ? restEndsAt : 0);
        Notification.Builder b = new Notification.Builder(ctx, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_gym)
            .setColor(ACCENT)
            .setContentTitle(title)
            .setContentText(resting ? restBody : body)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(Notification.CATEGORY_STATUS)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(openAppIntent(ctx));

        if (resting) {
            // Chronometer = the time left, exact even if ticks stop while the app sleeps; the bar shrinks with it.
            b.setSubText("Rest").setWhen(restEndsAt).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true);
            int total = (int) Math.max(1, restTotalMs / 1000);
            int left = (int) Math.min(total, Math.ceil(remainingMs / 1000.0));
            b.setProgress(total, left, false);
            main.postDelayed(tick, Math.min(TICK_MS, remainingMs));
        } else {
            b.setShowWhen(false);
        }
        if (photo != null) b.setLargeIcon(photo);
        List<Action> shownActions = resting ? restActions : actions;
        for (int i = 0; i < shownActions.size(); i++) {
            Action a = shownActions.get(i);
            Icon icon = Icon.createWithResource(ctx, R.drawable.ic_stat_gym);
            b.addAction(new Notification.Action.Builder(icon, a.label, actionIntent(ctx, a.id, i)).build());
        }
        Notification notification = b.build();
        manager().notify(NOTIFICATION_ID, notification);
        // Started from the first post (the app is on screen then); a refusal retries on the next one.
        if (!serviceStarted) serviceStarted = WorkoutService.start(ctx, NOTIFICATION_ID, notification);
    }

    private void stopService() {
        if (!serviceStarted) return;
        serviceStarted = false;
        WorkoutService.stop(getContext());
    }

    /** Alarm usage: buzzes even when HyperOS/MIUI mutes notification vibration. */
    private static void vibrateRestEnd(Context ctx) {
        Vibrator vibrator = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
            ? ((VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE)).getDefaultVibrator()
            : (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
        if (vibrator == null || !vibrator.hasVibrator()) return;
        VibrationEffect effect = VibrationEffect.createWaveform(REST_END_VIBRATION, -1);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            vibrator.vibrate(effect, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_ALARM));
        } else {
            vibrator.vibrate(effect, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
        }
    }

    /** Sets (or with 0, cancels) the wake-up that flips the notification out of the rest face. Idempotent per endsAt. */
    private void setRestEndAlarm(long endsAt) {
        if (endsAt == alarmAt) return;
        alarmAt = endsAt;
        Context ctx = getContext();
        AlarmManager alarms = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        Intent intent = new Intent(REST_END).setPackage(ctx.getPackageName());
        PendingIntent pending = PendingIntent.getBroadcast(ctx, REST_END_REQUEST, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (endsAt == 0) {
            alarms.cancel(pending);
            return;
        }
        boolean exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms();
        if (exact) alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, endsAt, pending);
        else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, endsAt, pending);
    }

    private static List<Action> parseActions(JSONArray array) {
        List<Action> out = new ArrayList<>();
        if (array == null) return out;
        for (int i = 0; i < array.length(); i++) {
            JSONObject o = array.optJSONObject(i);
            if (o != null) out.add(new Action(o.optString("id"), o.optString("label")));
        }
        return out;
    }

    /** Bundled thumbnail (scripts/gen-exercise-thumbs.mjs): offline, no download. */
    private void loadPhoto(String path) {
        io.execute(() -> {
            Bitmap result = null;
            try (InputStream in = getContext().getAssets().open(WEB_ASSETS + path)) {
                Bitmap raw = BitmapFactory.decodeStream(in);
                if (raw != null) result = squareThumb(raw);
            } catch (Exception e) {
                Log.w(TAG, "photo missing: " + path, e);
            }
            Bitmap loaded = result;
            main.post(() -> {
                if (!path.equals(photoPath)) return; // the exercise changed meanwhile
                photo = loaded;
                post();
            });
        });
    }

    private static Bitmap squareThumb(Bitmap raw) {
        int side = Math.min(raw.getWidth(), raw.getHeight());
        Bitmap square = Bitmap.createBitmap(raw, (raw.getWidth() - side) / 2, (raw.getHeight() - side) / 2, side, side);
        return Bitmap.createScaledBitmap(square, PHOTO_PX, PHOTO_PX, true);
    }

    private PendingIntent openAppIntent(Context ctx) {
        Intent launch = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (launch == null) launch = new Intent(ctx, MainActivity.class);
        launch.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, 0, launch, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** One request code per button slot, so each PendingIntent keeps its own extra. */
    private PendingIntent actionIntent(Context ctx, String id, int slot) {
        Intent intent = new Intent(ACTION).setPackage(ctx.getPackageName()).putExtra(EXTRA_ID, id);
        return PendingIntent.getBroadcast(ctx, 10 + slot, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private NotificationManager manager() {
        return (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
    }
}
