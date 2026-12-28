package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.List;

public class StaffNotificationActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_staff_notification);

        ImageView imgBack = findViewById(R.id.imgBack);
        imgBack.setOnClickListener(v -> finish());

        RecyclerView rvNotifications = findViewById(R.id.rvNotifications);
        rvNotifications.setLayoutManager(new LinearLayoutManager(this));

        // Fetch notifications from server and set up the adapter
        List<Notification> notifications = new ArrayList<>();
        StaffNotificationAdapter adapter = new StaffNotificationAdapter(notifications);
        rvNotifications.setAdapter(adapter);

        loadStaffNotifications(adapter, notifications);

        // --- Bottom Navigation ---
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation_staff);

        bottomNavigationView.setOnItemSelectedListener(item -> {
            int itemId = item.getItemId();

            if (itemId == R.id.nav_staff_home) {
                startActivity(new Intent(this, StaffDashboardActivity.class));
                finish();
                return true;
            }
            else if (itemId == R.id.nav_staff_attendances) {
                startActivity(new Intent(this, StaffAttendanceActivity.class));
                finish();
                return true;
            }
            else if (itemId == R.id.nav_staff_chat) {
                startActivity(new Intent(this, CommunityChatActivity.class)
                        .putExtra("ROLE", "STAFF"));
                finish();
                return true;
            }
            else if (itemId == R.id.nav_staff_profile) {
                startActivity(new Intent(this, StaffProfileActivity.class));
                finish();
                return true;
            }
            return false;
        });
    }

    // Load notifications from server
    private void loadStaffNotifications(StaffNotificationAdapter adapter, List<Notification> notifications) {
        android.app.ProgressDialog progress = new android.app.ProgressDialog(this);
        progress.setMessage("Loading notifications...");
        progress.setCancelable(false);
        progress.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getStaffNotifications(0).enqueue(new retrofit2.Callback<GetStaffNotificationsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetStaffNotificationsResponse> call, retrofit2.Response<GetStaffNotificationsResponse> response) {
                progress.dismiss();
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    notifications.clear();
                    if (response.body().getNotifications() != null) {
                        for (GetStaffNotificationsResponse.NotificationJson n : response.body().getNotifications()) {
                            notifications.add(new Notification(n.getTitle(), n.getMessage(), n.getCreatedAt()));
                        }
                    }
                    adapter.notifyDataSetChanged();
                } else {
                    android.widget.Toast.makeText(StaffNotificationActivity.this, "No notifications", android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetStaffNotificationsResponse> call, Throwable t) {
                progress.dismiss();
                android.widget.Toast.makeText(StaffNotificationActivity.this, "Failed to load notifications: " + t.getMessage(), android.widget.Toast.LENGTH_LONG).show();
            }
        });
    }
}
