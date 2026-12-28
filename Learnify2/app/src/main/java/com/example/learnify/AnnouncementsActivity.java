package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.DatePicker;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.TimePicker;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AnnouncementsActivity extends AppCompatActivity {

    private RecyclerView recyclerViewAnnouncements;
    private ProgressBar progressBar;
    private TextView txtMessage;
    private AnnouncementsAdapter adapter;
    private List<Announcement> announcements = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_announcements);

        findViewById(R.id.imgBack).setOnClickListener(v -> finish());

        progressBar = findViewById(R.id.progressBar);
        txtMessage = findViewById(R.id.txtMessage);
        recyclerViewAnnouncements = findViewById(R.id.recyclerViewAnnouncements);
        recyclerViewAnnouncements.setLayoutManager(new LinearLayoutManager(this));
        adapter = new AnnouncementsAdapter(this, announcements);
        recyclerViewAnnouncements.setAdapter(adapter);

        setupBottomNavigation();

        // Schedule for later
        CheckBox cbSchedule = findViewById(R.id.cbSchedule);
        LinearLayout scheduleLayout = findViewById(R.id.scheduleLayout);

        cbSchedule.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (isChecked) {
                scheduleLayout.setVisibility(View.VISIBLE);
            } else {
                scheduleLayout.setVisibility(View.GONE);
            }
        });

        // Send to spinner
        Spinner spinnerSendTo = findViewById(R.id.spinnerSendTo);
        String[] sendToOptions = {"Student", "Staff", "Both"};
        ArrayAdapter<String> adapterSpinner = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, sendToOptions);
        adapterSpinner.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerSendTo.setAdapter(adapterSpinner);

        Button btnSend = findViewById(R.id.btnSend);
        btnSend.setOnClickListener(v -> {
            String title = ((android.widget.EditText)findViewById(R.id.edtAnnouncementTitle)).getText() == null ? "" : ((android.widget.EditText)findViewById(R.id.edtAnnouncementTitle)).getText().toString().trim();
            String message = ((android.widget.EditText)findViewById(R.id.edtAnnouncementDesc)).getText() == null ? "" : ((android.widget.EditText)findViewById(R.id.edtAnnouncementDesc)).getText().toString().trim();
            String sendTo = ((Spinner)findViewById(R.id.spinnerSendTo)).getSelectedItem() == null ? "Both" : ((Spinner)findViewById(R.id.spinnerSendTo)).getSelectedItem().toString();
            boolean schedule = ((CheckBox)findViewById(R.id.cbSchedule)).isChecked();

            if (title.isEmpty() || message.isEmpty()) {
                Toast.makeText(AnnouncementsActivity.this, "Please enter title and message", Toast.LENGTH_SHORT).show();
                return;
            }

            int isScheduled = 0;
            String scheduledAt = null;
            if (schedule) {
                DatePicker dp = findViewById(R.id.datePicker);
                TimePicker tp = findViewById(R.id.timePicker);
                int year = dp.getYear();
                int month = dp.getMonth(); // zero-based
                int day = dp.getDayOfMonth();
                int hour = 0;
                int minute = 0;
                try {
                    hour = tp.getHour();
                    minute = tp.getMinute();
                } catch (NoSuchMethodError e) {
                    // For older API
                    try { hour = tp.getCurrentHour(); minute = tp.getCurrentMinute(); } catch (Exception ignored) {}
                }
                scheduledAt = String.format(Locale.US, "%04d-%02d-%02d %02d:%02d:00", year, month+1, day, hour, minute);
                isScheduled = 1;
            }

            sendAnnouncement(title, message, sendTo, isScheduled, scheduledAt);
        });

        fetchAnnouncements();
    }

    private void fetchAnnouncements() {
        progressBar.setVisibility(View.VISIBLE);
        recyclerViewAnnouncements.setVisibility(View.GONE);
        txtMessage.setVisibility(View.GONE);

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getAnnouncements("").enqueue(new Callback<GetAnnouncementsResponse>() {
            @Override
            public void onResponse(Call<GetAnnouncementsResponse> call, Response<GetAnnouncementsResponse> response) {
                progressBar.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null) {
                    GetAnnouncementsResponse res = response.body();
                    if (res.isSuccess() && res.getAnnouncements() != null && !res.getAnnouncements().isEmpty()) {
                        announcements.clear();
                        announcements.addAll(res.getAnnouncements());
                        adapter.notifyDataSetChanged();
                        recyclerViewAnnouncements.setVisibility(View.VISIBLE);
                        txtMessage.setVisibility(View.GONE);
                    } else {
                        recyclerViewAnnouncements.setVisibility(View.GONE);
                        txtMessage.setText("No announcements found.");
                        txtMessage.setVisibility(View.VISIBLE);
                    }
                } else {
                    recyclerViewAnnouncements.setVisibility(View.GONE);
                    txtMessage.setText("Failed to fetch announcements.");
                    txtMessage.setVisibility(View.VISIBLE);
                    String err = "";
                    try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                    Toast.makeText(AnnouncementsActivity.this, err.isEmpty() ? "Failed to fetch announcements" : err, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<GetAnnouncementsResponse> call, Throwable t) {
                progressBar.setVisibility(View.GONE);
                recyclerViewAnnouncements.setVisibility(View.GONE);
                txtMessage.setVisibility(View.VISIBLE);
                txtMessage.setText("Network error while fetching announcements.");
                Toast.makeText(AnnouncementsActivity.this, "Network error: " + (t.getMessage() != null ? t.getMessage() : ""), Toast.LENGTH_LONG).show();
            }
        });
    }

    private void sendAnnouncement(String title, String message, String sendTo, int isScheduled, String scheduledAt) {
        Button btnSend = findViewById(R.id.btnSend);
        btnSend.setEnabled(false);

        AddAnnouncementRequest req = new AddAnnouncementRequest();
        req.setTitle(title);
        req.setMessage(message);
        req.setSendTo(sendTo);
        req.setIsScheduled(isScheduled);
        req.setScheduledAt(scheduledAt);
        req.setCreatedBy(1); // TODO: set actual user id from login

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.addAnnouncement(req).enqueue(new Callback<GenericResponse>() {
            @Override
            public void onResponse(Call<GenericResponse> call, Response<GenericResponse> response) {
                btnSend.setEnabled(true);
                if (response.isSuccessful() && response.body() != null) {
                    GenericResponse res = response.body();
                    if (res.isSuccess()) {
                        Toast.makeText(AnnouncementsActivity.this, "Announcement sent", Toast.LENGTH_SHORT).show();
                        // refresh list
                        fetchAnnouncements();
                    } else {
                        Toast.makeText(AnnouncementsActivity.this, res.getMessage(), Toast.LENGTH_LONG).show();
                    }
                } else {
                    String err = "Failed to send announcement";
                    try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                    Toast.makeText(AnnouncementsActivity.this, err, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<GenericResponse> call, Throwable t) {
                btnSend.setEnabled(true);
                Toast.makeText(AnnouncementsActivity.this, "Network failure: " + (t.getMessage() != null ? t.getMessage() : ""), Toast.LENGTH_LONG).show();
            }
        });
    }

    private void setupBottomNavigation() {
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav == null) return;

        bottomNav.setSelectedItemId(R.id.nav_notifications);

        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();

            if (id == R.id.nav_admin_home) {
                startActivity(new Intent(this, AdminDashboardActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_manage_users) {
                startActivity(new Intent(this, ManageUsersActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_notifications) {
                return true;
            }
            else if (id == R.id.nav_admin_logout) {
                startActivity(new Intent(this, LoginActivity.class));
                finish();
                return true;
            }
            return false;
        });
    }
}
