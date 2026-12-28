package com.example.learnify.ui;

import android.app.Activity;
import android.os.SystemClock;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.runner.lifecycle.ActivityLifecycleMonitorRegistry;
import androidx.test.runner.lifecycle.Stage;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Small waits for real-device timing: activities take a moment to open and close. */
final class UiTestUtils {

    private UiTestUtils() { }

    /** Polls the scenario until it reaches {@code expected} or the timeout passes; returns the last state seen. */
    static Lifecycle.State waitForState(ActivityScenario<?> scenario, Lifecycle.State expected, long timeoutMs) {
        long deadline = System.currentTimeMillis() + timeoutMs;
        Lifecycle.State state = scenario.getState();
        while (state != expected && System.currentTimeMillis() < deadline) {
            SystemClock.sleep(100);
            state = scenario.getState();
        }
        return state;
    }

    /** Polls until none of the app's screens is in the foreground; returns the ones still resumed (empty = closed). */
    static List<Activity> waitForNoResumedActivity(long timeoutMs) {
        long deadline = System.currentTimeMillis() + timeoutMs;
        List<Activity> resumed = resumedActivities();
        while (!resumed.isEmpty() && System.currentTimeMillis() < deadline) {
            SystemClock.sleep(100);
            resumed = resumedActivities();
        }
        return resumed;
    }

    /** Polls until an activity of {@code type} is in the foreground; returns the class name that is in front at the end. */
    static String waitForResumedActivity(Class<? extends Activity> type, long timeoutMs) {
        long deadline = System.currentTimeMillis() + timeoutMs;
        String front = frontActivityName();
        while (!type.getName().equals(front) && System.currentTimeMillis() < deadline) {
            SystemClock.sleep(200);
            front = frontActivityName();
        }
        return front;
    }

    private static String frontActivityName() {
        List<Activity> resumed = resumedActivities();
        return resumed.isEmpty() ? "none" : resumed.get(0).getClass().getName();
    }

    /** Polls until the activity has window focus again, e.g. once a progress dialog over it closes. */
    static boolean waitForWindowFocus(Activity activity, long timeoutMs) {
        long deadline = System.currentTimeMillis() + timeoutMs;
        while (System.currentTimeMillis() < deadline) {
            boolean[] focused = new boolean[1];
            InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> focused[0] = activity.hasWindowFocus());
            if (focused[0]) return true;
            SystemClock.sleep(200);
        }
        return false;
    }

    private static List<Activity> resumedActivities() {
        List<Activity> result = new ArrayList<>();
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            Collection<Activity> activities =
                    ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(Stage.RESUMED);
            result.addAll(activities);
        });
        return result;
    }
}
