package com.example.learnify.ui;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.Espresso.pressBackUnconditionally;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.intent.Intents.intended;
import static androidx.test.espresso.intent.matcher.IntentMatchers.hasComponent;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Activity;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.espresso.intent.Intents;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.learnify.LoginActivity;
import com.example.learnify.R;
import com.example.learnify.SplashActivity;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.List;

/** UI automation for the Splash screen (see Learnify_UI_Automation_Test_Cases.xlsx). Runs on a device. */
@RunWith(AndroidJUnit4.class)
public class SplashScreenUiTest {

    @Before
    public void setUp() {
        Intents.init();
    }

    @After
    public void tearDown() {
        Intents.release();
    }

    /** TC_01: Splash screen loads with the Get Started button visible. */
    @Test
    public void tc01_splashScreenLoads() {
        try (ActivityScenario<SplashActivity> ignored = ActivityScenario.launch(SplashActivity.class)) {
            onView(withId(R.id.imgLogo)).check(matches(isDisplayed()));
            onView(withId(R.id.txtAppName)).check(matches(isDisplayed()));
            onView(withId(R.id.btnGetStarted)).check(matches(isDisplayed()));
        }
    }

    /** TC_02: Tapping Get Started opens Login and closes the Splash screen. */
    @Test
    public void tc02_getStartedOpensLogin() {
        try (ActivityScenario<SplashActivity> scenario = ActivityScenario.launch(SplashActivity.class)) {
            onView(withId(R.id.btnGetStarted)).perform(click());

            intended(hasComponent(LoginActivity.class.getName()));
            onView(withId(R.id.btnLogin)).check(matches(isDisplayed()));
            assertEquals("Splash should close so Back can't return to it",
                    Lifecycle.State.DESTROYED, UiTestUtils.waitForState(scenario, Lifecycle.State.DESTROYED, 5000));
        }
    }

    /** TC_03: Pressing Back on Login leaves the app instead of returning to the Splash screen. */
    @Test
    public void tc03_backFromLoginDoesNotReturnToSplash() {
        try (ActivityScenario<SplashActivity> scenario = ActivityScenario.launch(SplashActivity.class)) {
            onView(withId(R.id.btnGetStarted)).perform(click());
            onView(withId(R.id.btnLogin)).check(matches(isDisplayed()));
            UiTestUtils.waitForState(scenario, Lifecycle.State.DESTROYED, 5000);

            pressBackUnconditionally();

            List<Activity> stillOpen = UiTestUtils.waitForNoResumedActivity(5000);
            assertTrue("No Learnify screen should be in front after Back, but found: " + stillOpen,
                    stillOpen.isEmpty());
            assertEquals("Splash must not come back", Lifecycle.State.DESTROYED, scenario.getState());
        }
    }
}
