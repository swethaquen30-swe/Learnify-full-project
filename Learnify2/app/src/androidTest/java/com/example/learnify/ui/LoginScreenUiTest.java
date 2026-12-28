package com.example.learnify.ui;

import static androidx.test.espresso.Espresso.closeSoftKeyboard;
import static androidx.test.espresso.Espresso.onData;
import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.clearText;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.action.ViewActions.typeText;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.intent.Intents.assertNoUnverifiedIntents;
import static androidx.test.espresso.intent.Intents.intended;
import static androidx.test.espresso.intent.matcher.IntentMatchers.hasComponent;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withSpinnerText;
import static org.hamcrest.Matchers.hasToString;
import static org.junit.Assert.assertEquals;

import android.widget.Spinner;
import android.widget.SpinnerAdapter;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.espresso.intent.Intents;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.learnify.ForgotPasswordActivity;
import com.example.learnify.LoginActivity;
import com.example.learnify.R;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * UI automation for the Login screen (see Learnify_UI_Automation_Test_Cases.xlsx). Runs on a device.
 * None of these cases reach the server: they stop at the app's own checks.
 */
@RunWith(AndroidJUnit4.class)
public class LoginScreenUiTest {

    @Before
    public void setUp() {
        Intents.init();
    }

    @After
    public void tearDown() {
        Intents.release();
    }

    /** TC_04: The role dropdown offers Admin, Student and Staff, and a picked role shows in it. */
    @Test
    public void tc04_roleDropdownOptions() {
        try (ActivityScenario<LoginActivity> scenario = ActivityScenario.launch(LoginActivity.class)) {
            List<String> roles = new ArrayList<>();
            scenario.onActivity(activity -> {
                SpinnerAdapter adapter = ((Spinner) activity.findViewById(R.id.spinnerRole)).getAdapter();
                for (int i = 0; i < adapter.getCount(); i++) roles.add(adapter.getItem(i).toString());
            });
            assertEquals(Arrays.asList("Admin", "Student", "Staff"), roles);

            onView(withId(R.id.spinnerRole)).perform(click());
            onData(hasToString("Staff")).perform(click());
            onView(withId(R.id.spinnerRole)).check(matches(withSpinnerText("Staff")));
        }
    }

    /**
     * TC_05: Tapping Login with email and password blank keeps the user on Login.
     * The app shows the toast "Please enter email and password"; Espresso can't read toasts
     * reliably on Android 11+, so this checks the effect instead: no screen opens and no
     * request starts (Login stays open and resumed).
     */
    @Test
    public void tc05_emptyFieldsStayOnLogin() {
        try (ActivityScenario<LoginActivity> scenario = ActivityScenario.launch(LoginActivity.class)) {
            onView(withId(R.id.edtEmail)).perform(clearText());
            onView(withId(R.id.edtPassword)).perform(clearText());
            closeSoftKeyboard();

            onView(withId(R.id.btnLogin)).perform(click());

            assertStillOnLogin(scenario);
        }
    }

    /** TC_06: Tapping Login with an email but no password keeps the user on Login (same toast as TC_05). */
    @Test
    public void tc06_passwordEmptyStaysOnLogin() {
        try (ActivityScenario<LoginActivity> scenario = ActivityScenario.launch(LoginActivity.class)) {
            onView(withId(R.id.edtEmail)).perform(clearText(), typeText("student@learnify.test"));
            onView(withId(R.id.edtPassword)).perform(clearText());
            closeSoftKeyboard();

            onView(withId(R.id.btnLogin)).perform(click());

            assertStillOnLogin(scenario);
        }
    }

    /** TC_13: Tapping "Forgot password" opens the Forgot Password screen. */
    @Test
    public void tc13_openForgotPassword() {
        try (ActivityScenario<LoginActivity> ignored = ActivityScenario.launch(LoginActivity.class)) {
            onView(withId(R.id.txtForgotPassword)).perform(click());

            intended(hasComponent(ForgotPasswordActivity.class.getName()));
            onView(withId(R.id.btnResetPassword)).check(matches(isDisplayed()));
        }
    }

    /** No other screen opened (the only intent is the test's own launch) and Login is still in front. */
    private static void assertStillOnLogin(ActivityScenario<LoginActivity> scenario) {
        intended(hasComponent(LoginActivity.class.getName()));
        assertNoUnverifiedIntents();
        onView(withId(R.id.btnLogin)).check(matches(isDisplayed()));
        assertEquals(Lifecycle.State.RESUMED, scenario.getState());
    }
}
