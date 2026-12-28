package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class StudentProfileActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_student_profile);

        // --- Back and Settings Navigation ---
        ImageView imgBack = findViewById(R.id.imgBack);
        imgBack.setOnClickListener(v -> finish());

        ImageView imgSettings = findViewById(R.id.imgSettings);
        imgSettings.setOnClickListener(v -> {
            // TODO: Implement settings screen navigation
        });

        // --- Bottom Navigation ---
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_profile);

        bottomNavigationView.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_home) {
                startActivity(new Intent(this, StudentDashboardActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_ai_quiz) {
                startActivity(new Intent(this, AiQuizActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_community) {
                startActivity(new Intent(this, CommunityChatActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_profile) {
                // Already on this screen
                return true;
            }
            return false;
        });

        // --- Populate Profile Data ---
        // Fetch the currently logged-in user's profile from the server
        android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) {
            // No user id stored; redirect to login
            android.widget.Toast.makeText(this, "User session not found. Please log in again.", android.widget.Toast.LENGTH_LONG).show();
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }
        fetchUserProfile(userId);
    }

    private void fetchUserProfile(int userId) {
        final android.app.ProgressDialog progress = new android.app.ProgressDialog(this);
        progress.setMessage("Loading profile...");
        progress.setCancelable(false);
        progress.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getUserProfile(userId).enqueue(new retrofit2.Callback<UserProfileResponse>() {
            @Override
            public void onResponse(retrofit2.Call<UserProfileResponse> call, retrofit2.Response<UserProfileResponse> response) {
                progress.dismiss();
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        UserProfileResponse res = response.body();
                        if (res.isSuccess() && res.getUser() != null) {
                            User u = res.getUser();
                            // Mask password
                            String maskedPassword = "********";
                            setProfileData(
                                    u.getFullName() != null ? u.getFullName() : "",
                                    u.getEmail() != null ? u.getEmail() : "",
                                    u.getPhone() != null ? u.getPhone() : "",
                                    maskedPassword,
                                    u.getGender() != null ? u.getGender() : "",
                                    u.getDateOfJoining() != null ? u.getDateOfJoining() : "",
                                    u.getClassName() != null ? u.getClassName() : "",
                                    u.getSubject() != null ? u.getSubject() : ""
                            );
                        } else {
                            android.widget.Toast.makeText(StudentProfileActivity.this, res.getMessage() != null ? res.getMessage() : "Failed to load profile", android.widget.Toast.LENGTH_LONG).show();
                        }
                    } else {
                        String err = "Failed to load profile";
                        try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                        android.widget.Toast.makeText(StudentProfileActivity.this, err, android.widget.Toast.LENGTH_LONG).show();
                    }
                } catch (Exception ex) {
                    android.util.Log.e("StudentProfile", "onResponse", ex);
                    android.widget.Toast.makeText(StudentProfileActivity.this, "An error occurred while loading profile", android.widget.Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<UserProfileResponse> call, Throwable t) {
                progress.dismiss();
                android.util.Log.e("StudentProfile", "onFailure", t);
                android.widget.Toast.makeText(StudentProfileActivity.this, "Network error: " + (t.getMessage() != null ? t.getMessage() : ""), android.widget.Toast.LENGTH_LONG).show();
            }
        });
    }

    private void setProfileData(String fullName, String email, String phone, String password, String gender, String joiningDate, String className, String subjects) {
        ((TextView) findViewById(R.id.fullName)).setText(fullName);
        ((TextView) findViewById(R.id.email)).setText(email);
        ((TextView) findViewById(R.id.phoneValue)).setText(phone);
        ((TextView) findViewById(R.id.passwordValue)).setText(password);
        ((TextView) findViewById(R.id.genderValue)).setText(gender);
        ((TextView) findViewById(R.id.joiningDateValue)).setText(joiningDate);
        ((TextView) findViewById(R.id.classValue)).setText(className);
        ((TextView) findViewById(R.id.subjectValue)).setText(subjects);
    }
}
