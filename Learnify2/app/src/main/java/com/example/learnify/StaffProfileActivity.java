package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class StaffProfileActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_staff_profile);

        BottomNavigationView bottomNavigationView =
                findViewById(R.id.bottom_navigation_staff);

        // 🔒 SAFETY CHECK (prevents crash)
        if (bottomNavigationView == null) {
            return;
        }

        bottomNavigationView.setSelectedItemId(R.id.nav_staff_profile);

        bottomNavigationView.setOnItemSelectedListener(item -> {
            int id = item.getItemId();

            if (id == R.id.nav_staff_home) {
                startActivity(new Intent(this, StaffDashboardActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_staff_attendances) {
                startActivity(new Intent(this, StaffAttendanceActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_staff_chat) {
                startActivity(new Intent(this, CommunityChatActivity.class)
                        .putExtra("ROLE", "STAFF"));
                finish();
                return true;
            }
            else if (id == R.id.nav_staff_profile) {
                return true;
            }
            else if (id == R.id.nav_staff_logout) {
                showLogoutDialog();
                return true;
            }
            return false;
        });

        findViewById(R.id.backButton).setOnClickListener(v -> finish());

        // Populate staff profile from server
        android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) {
            android.widget.Toast.makeText(this, "User session not found. Please log in again.", android.widget.Toast.LENGTH_LONG).show();
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }

        fetchStaffProfile(userId);
    }

    private void fetchStaffProfile(int userId) {
        final android.app.ProgressDialog progress = new android.app.ProgressDialog(this);
        progress.setMessage("Loading profile...");
        progress.setCancelable(false);
        progress.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        // Call staff-specific endpoint to ensure only staff records are returned
        api.getStaffProfile(userId).enqueue(new retrofit2.Callback<GetStaffProfileResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetStaffProfileResponse> call, retrofit2.Response<GetStaffProfileResponse> response) {
                progress.dismiss();
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        GetStaffProfileResponse res = response.body();
                        if (res.isSuccess() && res.getStaff() != null) {
                            User u = res.getStaff();
                            android.widget.TextView tvName = findViewById(R.id.staff_name);
                            android.widget.TextView tvDetails = findViewById(R.id.staff_details);

                            String name = u.getFullName() != null ? u.getFullName() : "";
                            String email = u.getEmail() != null ? u.getEmail() : "";
                            String phone = u.getPhone() != null ? u.getPhone() : "";

                            // Set top card name and clear its details; place email & phone in the details card
                            tvName.setText(name);
                            if (tvDetails != null) tvDetails.setText("");

                            android.widget.TextView tvEmail = findViewById(R.id.tv_email_value);
                            android.widget.TextView tvPhone = findViewById(R.id.tv_phone_value);
                            if (tvEmail != null) tvEmail.setText(email);
                            if (tvPhone != null) tvPhone.setText(phone);
                        } else {
                            // Fallback: try the generic user profile endpoint
                            loadGenericUserProfile(userId, progress);
                        }
                    } else {
                        // Fallback: try the generic user profile endpoint
                        loadGenericUserProfile(userId, progress);
                    }
                } catch (Exception ex) {
                    android.util.Log.e("StaffProfile", "onResponse", ex);
                    android.widget.Toast.makeText(StaffProfileActivity.this, "An error occurred while loading profile", android.widget.Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetStaffProfileResponse> call, Throwable t) {
                progress.dismiss();
                android.util.Log.e("StaffProfile", "onFailure", t);
                // Try the generic endpoint as a fallback
                loadGenericUserProfile(userId, progress);
            }
        });

    }

    private void loadGenericUserProfile(int userId, android.app.ProgressDialog progress) {
        // Show progress if not already visible
        try { if (progress != null && !progress.isShowing()) progress.show(); } catch (Exception ignored) {}

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getUserProfile(userId).enqueue(new retrofit2.Callback<UserProfileResponse>() {
            @Override
            public void onResponse(retrofit2.Call<UserProfileResponse> call, retrofit2.Response<UserProfileResponse> response) {
                if (progress != null) progress.dismiss();
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess() && response.body().getUser() != null) {
                    User u = response.body().getUser();
                    android.widget.TextView tvName = findViewById(R.id.staff_name);
                    android.widget.TextView tvDetails = findViewById(R.id.staff_details);

                    String name = u.getFullName() != null ? u.getFullName() : "";
                    String email = u.getEmail() != null ? u.getEmail() : "";
                    String phone = u.getPhone() != null ? u.getPhone() : "";

                    tvName.setText(name);
                    if (tvDetails != null) tvDetails.setText("");

                    android.widget.TextView tvEmail = findViewById(R.id.tv_email_value);
                    android.widget.TextView tvPhone = findViewById(R.id.tv_phone_value);
                    if (tvEmail != null) tvEmail.setText(email);
                    if (tvPhone != null) tvPhone.setText(phone);
                } else {
                    android.widget.Toast.makeText(StaffProfileActivity.this, "Failed to load profile", android.widget.Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<UserProfileResponse> call, Throwable t) {
                if (progress != null) progress.dismiss();
                android.widget.Toast.makeText(StaffProfileActivity.this, "Network error: " + t.getMessage(), android.widget.Toast.LENGTH_LONG).show();
            }
        });
    }

    private void showLogoutDialog() {
        new AlertDialog.Builder(this)
                .setTitle("Log Out")
                .setMessage("Are you sure you want to log out?")
                .setPositiveButton("Log Out", (d, w) -> {
                    startActivity(new Intent(this, LoginActivity.class));
                    finishAffinity();
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
}
