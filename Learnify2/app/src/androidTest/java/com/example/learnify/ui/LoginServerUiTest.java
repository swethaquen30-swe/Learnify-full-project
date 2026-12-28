package com.example.learnify.ui;

import static androidx.test.espresso.Espresso.closeSoftKeyboard;
import static androidx.test.espresso.Espresso.onData;
import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.clearText;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.action.ViewActions.replaceText;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.hamcrest.Matchers.hasToString;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.Assume.assumeTrue;

import android.app.Activity;
import android.os.Bundle;
import android.os.SystemClock;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import com.example.learnify.AdminDashboardActivity;
import com.example.learnify.ApiClient;
import com.example.learnify.LoginActivity;
import com.example.learnify.R;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Login cases that need the Learnify server (see Learnify_UI_Automation_Test_Cases.xlsx). Runs on a device.
 *
 * Each test is skipped, not failed, when the server's ping.php doesn't answer, so a down server
 * can't make them pass by accident. Account details are never stored in code: pass them when running, e.g.
 *   adb shell am instrument -w -e class com.example.learnify.ui.LoginServerUiTest
 *       -e adminEmail YOUR_EMAIL -e adminPassword YOUR_PASSWORD
 *       com.example.learnify.test/androidx.test.runner.AndroidJUnitRunner
 * or in Android Studio: Run > Edit Configurations > the test > Instrumentation arguments.
 */
@RunWith(AndroidJUnit4.class)
public class LoginServerUiTest {

    private static final long SERVER_TIMEOUT_MS = 40_000;

    /** TC_07: A wrong password is rejected and the user stays on Login. */
    @Test
    public void tc07_wrongPasswordStaysOnLogin() {
        assumeServerReachable();
        try (ActivityScenario<LoginActivity> scenario = ActivityScenario.launch(LoginActivity.class)) {
            selectRole("Admin");
            enterCredentials("no-such-user@learnify.test", "wrong-password-ui-test");
            onView(withId(R.id.btnLogin)).perform(click());

            Activity login = currentActivity(scenario);
            SystemClock.sleep(500); // let the "Logging in..." dialog appear before waiting for it to close
            assertTrue("Login request didn't finish in time", UiTestUtils.waitForWindowFocus(login, SERVER_TIMEOUT_MS));

            onView(withId(R.id.btnLogin)).check(matches(isDisplayed()));
            assertEquals(Lifecycle.State.RESUMED, scenario.getState());
        }
    }

    /** TC_09: Valid admin details open the Admin dashboard. Needs -e adminEmail and -e adminPassword. */
    @Test
    public void tc09_adminLoginOpensAdminDashboard() {
        String email = requiredArgument("adminEmail");
        String password = requiredArgument("adminPassword");
        assumeServerReachable();
        try (ActivityScenario<LoginActivity> ignored = ActivityScenario.launch(LoginActivity.class)) {
            selectRole("Admin");
            enterCredentials(email, password);
            onView(withId(R.id.btnLogin)).perform(click());

            assertEquals(AdminDashboardActivity.class.getName(),
                    UiTestUtils.waitForResumedActivity(AdminDashboardActivity.class, SERVER_TIMEOUT_MS));
        }
    }

    private static void selectRole(String role) {
        onView(withId(R.id.spinnerRole)).perform(click());
        onData(hasToString(role)).perform(click());
    }

    private static void enterCredentials(String email, String password) {
        onView(withId(R.id.edtEmail)).perform(clearText(), replaceText(email));
        onView(withId(R.id.edtPassword)).perform(clearText(), replaceText(password));
        closeSoftKeyboard();
    }

    private static Activity currentActivity(ActivityScenario<LoginActivity> scenario) {
        Activity[] holder = new Activity[1];
        scenario.onActivity(activity -> holder[0] = activity);
        return holder[0];
    }

    /** Skips the test (with a reason) when the argument wasn't passed to the run. */
    private static String requiredArgument(String name) {
        Bundle args = InstrumentationRegistry.getArguments();
        String value = args.getString(name);
        assumeTrue("Pass -e " + name + " <value> to run this test", value != null && !value.isEmpty());
        return value;
    }

    /** Skips the test when the app's API server doesn't answer ping.php. */
    private static void assumeServerReachable() {
        String pingUrl = ApiClient.getBaseUrl().trim() + "ping.php";
        boolean reachable;
        try {
            HttpURLConnection conn = (HttpURLConnection) new URL(pingUrl).openConnection();
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            reachable = conn.getResponseCode() == 200;
            conn.disconnect();
        } catch (Exception e) {
            reachable = false;
        }
        assumeTrue("Learnify server not reachable at " + pingUrl + "; start XAMPP and ngrok", reachable);
    }
}
