package com.example.learnify.ui;

import static androidx.test.espresso.Espresso.closeSoftKeyboard;
import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.clearText;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.intent.Intents.assertNoUnverifiedIntents;
import static androidx.test.espresso.intent.Intents.intended;
import static androidx.test.espresso.intent.matcher.IntentMatchers.hasComponent;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.isEnabled;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.junit.Assert.assertEquals;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.espresso.intent.Intents;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.learnify.ForgotPasswordActivity;
import com.example.learnify.R;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

/** UI automation for the Forgot Password screen (see Learnify_UI_Automation_Test_Cases.xlsx). Runs on a device. */
@RunWith(AndroidJUnit4.class)
public class ForgotPasswordUiTest {

    @Before
    public void setUp() {
        Intents.init();
    }

    @After
    public void tearDown() {
        Intents.release();
    }

    /**
     * TC_14: Submitting the form empty is blocked before any request is sent.
     * The app shows the toast "Please fill all fields" (not readable by Espresso on Android 11+).
     * It only turns the Reset button off once a request starts, so a button that stays on,
     * with no screen change, shows that no request was sent.
     */
    @Test
    public void tc14_resetWithEmptyFieldsIsBlocked() {
        try (ActivityScenario<ForgotPasswordActivity> scenario = ActivityScenario.launch(ForgotPasswordActivity.class)) {
            onView(withId(R.id.edtEmailUsername)).perform(clearText());
            onView(withId(R.id.edtNewPassword)).perform(clearText());
            onView(withId(R.id.edtConfirmNewPassword)).perform(clearText());
            closeSoftKeyboard();

            onView(withId(R.id.btnResetPassword)).perform(click());

            onView(withId(R.id.btnResetPassword)).check(matches(isEnabled()));
            onView(withId(R.id.btnResetPassword)).check(matches(isDisplayed()));
            intended(hasComponent(ForgotPasswordActivity.class.getName()));
            assertNoUnverifiedIntents();
            assertEquals(Lifecycle.State.RESUMED, scenario.getState());
        }
    }
}
