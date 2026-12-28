package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class NotificationActivity extends AppCompatActivity {

    private RecyclerView recyclerView;
    private ProgressBar progressBar;
    private TextView txtMessage;
    private NotificationAdapter adapter;
    private List<StudentNotification> notificationList = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_notification);

        findViewById(R.id.imgBack).setOnClickListener(v -> finish());

        progressBar = findViewById(R.id.progressBarNotifications);
        txtMessage = findViewById(R.id.txtMessageNotifications);

        recyclerView = findViewById(R.id.recyclerViewNotifications);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        adapter = new NotificationAdapter(notificationList);
        recyclerView.setAdapter(adapter);

        setupBottomNavigation();

        // Fetch notifications for current student
        android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User session not found. Please log in again.", Toast.LENGTH_LONG).show();
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }

        fetchNotifications(userId);
    }

    private void fetchNotifications(int studentId) {
        progressBar.setVisibility(View.VISIBLE);
        recyclerView.setVisibility(View.GONE);
        txtMessage.setVisibility(View.GONE);

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getStudentNotifications(studentId).enqueue(new Callback<GetStudentNotificationsResponse>() {
            @Override
            public void onResponse(Call<GetStudentNotificationsResponse> call, Response<GetStudentNotificationsResponse> response) {
                progressBar.setVisibility(View.GONE);
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        GetStudentNotificationsResponse res = response.body();
                        if (res.isSuccess() && res.getNotifications() != null && !res.getNotifications().isEmpty()) {
                            notificationList.clear();
                            notificationList.addAll(res.getNotifications());
                            adapter.notifyDataSetChanged();
                            recyclerView.setVisibility(View.VISIBLE);
                            txtMessage.setVisibility(View.GONE);
                        } else {
                            recyclerView.setVisibility(View.GONE);
                            txtMessage.setText(res.getMessage() != null && !res.getMessage().isEmpty() ? res.getMessage() : "No notifications found.");
                            txtMessage.setVisibility(View.VISIBLE);
                        }
                    } else {
                        recyclerView.setVisibility(View.GONE);
                        txtMessage.setText("Failed to fetch notifications.");
                        txtMessage.setVisibility(View.VISIBLE);
                        String err = "";
                        try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                        Toast.makeText(NotificationActivity.this, err.isEmpty() ? "Failed to fetch notifications" : err, Toast.LENGTH_LONG).show();
                    }
                } catch (Exception ex) {
                    android.util.Log.e("Notifications", "onResponse", ex);
                    Toast.makeText(NotificationActivity.this, "An error occurred while processing notifications.", Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<GetStudentNotificationsResponse> call, Throwable t) {
                progressBar.setVisibility(View.GONE);
                recyclerView.setVisibility(View.GONE);
                txtMessage.setVisibility(View.VISIBLE);
                txtMessage.setText("Network error while fetching notifications.");
                Toast.makeText(NotificationActivity.this, "Network error: " + (t.getMessage() != null ? t.getMessage() : ""), Toast.LENGTH_LONG).show();
            }
        });
    }

    private void setupBottomNavigation() {
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav == null) return;

        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();

            if (id == R.id.nav_home) {
                startActivity(new Intent(this, StudentDashboardActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_ai_quiz) {
                startActivity(new Intent(this, AiQuizActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_community) {
                startActivity(new Intent(this, StudentCommunityActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_profile) {
                startActivity(new Intent(this, StudentProfileActivity.class));
                finish();
                return true;
            }
            return false;
        });
    }
}
