package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class StaffDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_staff_dashboard);

        ImageView logoutIcon = findViewById(R.id.imgLogout);
        logoutIcon.setOnClickListener(v -> {
            Intent intent = new Intent(StaffDashboardActivity.this, LoginActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finish();
        });

        // Load current staff profile into top card (name, dept/subject, contact)
        loadStaffProfile();

        BottomNavigationView bottomNavigationView =
                findViewById(R.id.bottom_navigation_staff);

        // Highlight HOME
        bottomNavigationView.setSelectedItemId(R.id.nav_staff_home);

        bottomNavigationView.setOnItemSelectedListener(item -> {
            int itemId = item.getItemId();

            if (itemId == R.id.nav_staff_home) {
                return true; // already on dashboard
            }
            else if (itemId == R.id.nav_staff_attendances) {
                startActivity(new Intent(this, StaffAttendanceActivity.class));
                return true;
            }
            else if (itemId == R.id.nav_staff_chat) {
                startActivity(new Intent(this, CommunityChatActivity.class)
                        .putExtra("ROLE", "STAFF"));
                return true;
            }
            else if (itemId == R.id.nav_staff_profile) {
                startActivity(new Intent(this, StaffProfileActivity.class));
                return true;
            }
            return false;
        });

        // ===== CARD CLICKS =====
        CardView markAttendanceCard = findViewById(R.id.card_mark_attendance);
        markAttendanceCard.setOnClickListener(v ->
                startActivity(new Intent(this, StaffAttendanceActivity.class))
        );

        CardView uploadMaterialCard = findViewById(R.id.card_upload_material);
        uploadMaterialCard.setOnClickListener(v ->
                startActivity(new Intent(this, UploadMaterialActivity.class))
        );

        CardView notificationsCard = findViewById(R.id.card_notifications);
        notificationsCard.setOnClickListener(v ->
                startActivity(new Intent(this, StaffNotificationActivity.class))
        );

        // Load total student count into dashboard card
        loadTotalStudents();
    }

    private void loadStaffProfile() {
        android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) return; // no session

        final android.widget.TextView tvName = findViewById(R.id.txtName);
        final android.widget.TextView tvDept = findViewById(R.id.txtDept);
        final android.widget.Button btnContact = findViewById(R.id.btnContact);

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getStaffProfile(userId).enqueue(new retrofit2.Callback<GetStaffProfileResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetStaffProfileResponse> call, retrofit2.Response<GetStaffProfileResponse> response) {
                try {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        User s = response.body().getStaff();
                        if (s != null) {
                            String name = s.getFullName() != null ? s.getFullName() : "";
                            String dept = s.getSubject() != null ? s.getSubject() : "";
                            final String phone = s.getPhone() != null ? s.getPhone() : "";

                            tvName.setText(name);
                            tvDept.setText(dept);

                            btnContact.setOnClickListener(v -> {
                                if (phone.isEmpty()) {
                                    android.widget.Toast.makeText(StaffDashboardActivity.this, "Phone number not available", android.widget.Toast.LENGTH_SHORT).show();
                                    return;
                                }
                                Intent intent = new Intent(Intent.ACTION_DIAL);
                                intent.setData(android.net.Uri.parse("tel:" + phone));
                                startActivity(intent);
                            });
                        }
                    } else {
                        // If staff-specific endpoint not available, try generic user profile
                        api.getUserProfile(userId).enqueue(new retrofit2.Callback<UserProfileResponse>() {
                            @Override
                            public void onResponse(retrofit2.Call<UserProfileResponse> call, retrofit2.Response<UserProfileResponse> response) {
                                if (response.isSuccessful() && response.body() != null && response.body().isSuccess() && response.body().getUser() != null) {
                                    User u = response.body().getUser();
                                    String name = u.getFullName() != null ? u.getFullName() : "";
                                    String dept = u.getSubject() != null ? u.getSubject() : "";
                                    final String phone = u.getPhone() != null ? u.getPhone() : "";

                                    tvName.setText(name);
                                    tvDept.setText(dept);

                                    btnContact.setOnClickListener(v -> {
                                        if (phone.isEmpty()) {
                                            android.widget.Toast.makeText(StaffDashboardActivity.this, "Phone number not available", android.widget.Toast.LENGTH_SHORT).show();
                                            return;
                                        }
                                        Intent intent = new Intent(Intent.ACTION_DIAL);
                                        intent.setData(android.net.Uri.parse("tel:" + phone));
                                        startActivity(intent);
                                    });
                                }
                            }

                            @Override
                            public void onFailure(retrofit2.Call<UserProfileResponse> call, Throwable t) { /* ignore */ }
                        });
                    }
                } catch (Exception ex) {
                    android.util.Log.e("StaffDashboard", "onResponseProfile", ex);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetStaffProfileResponse> call, Throwable t) {
                android.util.Log.e("StaffDashboard", "Failed to load staff profile", t);
            }
        });
    }

    private void loadTotalStudents() {
        final android.widget.TextView tvCount = findViewById(R.id.value_total_students);
        if (tvCount == null) return;

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getTotalStudents().enqueue(new retrofit2.Callback<GetCountResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetCountResponse> call, retrofit2.Response<GetCountResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    tvCount.setText(String.valueOf(response.body().getCount()));
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetCountResponse> call, Throwable t) {
                android.util.Log.e("StaffDashboard", "Failed to load total students", t);
            }
        });
    }
}
