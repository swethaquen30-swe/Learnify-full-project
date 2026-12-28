package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class AdminDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_dashboard);

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_admin_home);

        bottomNavigationView.setOnItemSelectedListener(item -> {

            int itemId = item.getItemId();

            if (itemId == R.id.nav_admin_home) {
                return true;
            }

            if (itemId == R.id.nav_manage_users) {
                Intent intent = new Intent(AdminDashboardActivity.this, ManageUsersActivity.class);
                startActivity(intent);
                return true;
            }

            if (itemId == R.id.nav_notifications) {
                startActivity(new Intent(this, AnnouncementsActivity.class));
                return true;
            }

            if (itemId == R.id.nav_admin_logout) {
                startActivity(new Intent(this, LoginActivity.class));
                finish();
                return true;
            }

            return false;
        });

        // Card navigation (must match bottom nav)
        CardView manageUsersCard = findViewById(R.id.card_manage_users);
        manageUsersCard.setOnClickListener(v ->
                startActivity(new Intent(this, ManageUsersActivity.class))
        );

        CardView feeManagementCard = findViewById(R.id.card_fee_management);
        feeManagementCard.setOnClickListener(v ->
                startActivity(new Intent(this, FeeManagementActivity.class))
        );

        CardView eventsHolidaysCard = findViewById(R.id.card_events_holidays);
        eventsHolidaysCard.setOnClickListener(v ->
                startActivity(new Intent(this, EventsHolidaysActivity.class))
        );

        CardView announcementsCard = findViewById(R.id.card_announcements);
        announcementsCard.setOnClickListener(v ->
                startActivity(new Intent(this, AnnouncementsActivity.class))
        );

        TextView profileBadge = findViewById(R.id.txtProfileBadge);
        profileBadge.setOnClickListener(v ->
                startActivity(new Intent(this, AdminProfileActivity.class))
        );

        // Summary counts
        final android.widget.TextView txtTotalStudentsCount = findViewById(R.id.txtTotalStudentsCount);
        final android.widget.TextView txtStaffCount = findViewById(R.id.txtStaffCount);

        // Fetch counts from server
        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getTotalStudents().enqueue(new retrofit2.Callback<GetCountResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetCountResponse> call, retrofit2.Response<GetCountResponse> response) {
                try {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        txtTotalStudentsCount.setText(String.valueOf(response.body().getCount()));
                    } else {
                        android.util.Log.e("AdminDashboard", "Failed to fetch total students");
                    }
                } catch (Exception ex) {
                    android.util.Log.e("AdminDashboard", "onResponseTotalStudents", ex);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetCountResponse> call, Throwable t) {
                android.util.Log.e("AdminDashboard", "onFailureTotalStudents", t);
            }
        });

        api.getTotalStaff().enqueue(new retrofit2.Callback<GetCountResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetCountResponse> call, retrofit2.Response<GetCountResponse> response) {
                try {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        txtStaffCount.setText(String.valueOf(response.body().getCount()));
                    } else {
                        android.util.Log.e("AdminDashboard", "Failed to fetch staff count");
                    }
                } catch (Exception ex) {
                    android.util.Log.e("AdminDashboard", "onResponseStaffCount", ex);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetCountResponse> call, Throwable t) {
                android.util.Log.e("AdminDashboard", "onFailureStaffCount", t);
            }
        });

        // Events count
        final android.widget.TextView txtEventsCount = findViewById(R.id.txtEventsCount);
        api.getTotalEvents().enqueue(new retrofit2.Callback<GetCountResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetCountResponse> call, retrofit2.Response<GetCountResponse> response) {
                try {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        txtEventsCount.setText(String.valueOf(response.body().getCount()));
                    } else {
                        android.util.Log.e("AdminDashboard", "Failed to fetch events count");
                    }
                } catch (Exception ex) {
                    android.util.Log.e("AdminDashboard", "onResponseEventsCount", ex);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetCountResponse> call, Throwable t) {
                android.util.Log.e("AdminDashboard", "onFailureEventsCount", t);
            }
        });

        // Overall attendance percentage
        final android.widget.TextView txtAttendancePercent = findViewById(R.id.txtAttendancePercent);
        api.getOverallAttendance().enqueue(new retrofit2.Callback<GetAttendanceOverallResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetAttendanceOverallResponse> call, retrofit2.Response<GetAttendanceOverallResponse> response) {
                try {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        // Display as rounded 1-decimal percent with percent sign
                        txtAttendancePercent.setText(String.format("%.1f%%", response.body().getPercent()));
                    } else {
                        android.util.Log.e("AdminDashboard", "Failed to fetch overall attendance");
                    }
                } catch (Exception ex) {
                    android.util.Log.e("AdminDashboard", "onResponseAttendanceOverall", ex);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetAttendanceOverallResponse> call, Throwable t) {
                android.util.Log.e("AdminDashboard", "onFailureAttendanceOverall", t);
            }
        });
    }
}
