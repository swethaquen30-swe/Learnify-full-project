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

public class EventsHolidaysActivity extends AppCompatActivity {

    private static final int REQ_ADD_EVENT = 100;

    private RecyclerView recyclerEvents;
    private ProgressBar progressBar;
    private TextView txtMessage;
    private EventsAdapter adapter;
    private List<Event> eventList = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_events_holidays);

        recyclerEvents = findViewById(R.id.recyclerEvents);
        progressBar = findViewById(R.id.progressBar);
        txtMessage = findViewById(R.id.txtMessage);

        recyclerEvents.setLayoutManager(new LinearLayoutManager(this));
        adapter = new EventsAdapter(this, eventList);
        recyclerEvents.setAdapter(adapter);

        findViewById(R.id.imgBack).setOnClickListener(v -> finish());
        findViewById(R.id.fabAddEvent).setOnClickListener(v -> startActivityForResult(new Intent(EventsHolidaysActivity.this, AddEventActivity.class), REQ_ADD_EVENT));

        fetchEvents();
        setupBottomNavigation();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_ADD_EVENT && resultCode == RESULT_OK) {
            // Refresh list
            fetchEvents();
        }
    }

    private void fetchEvents() {
        progressBar.setVisibility(View.VISIBLE);
        recyclerEvents.setVisibility(View.GONE);
        txtMessage.setVisibility(View.GONE);

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getEvents().enqueue(new Callback<GetEventsResponse>() {
            @Override
            public void onResponse(Call<GetEventsResponse> call, Response<GetEventsResponse> response) {
                progressBar.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null) {
                    GetEventsResponse res = response.body();
                    if (res.isSuccess() && res.getEvents() != null && !res.getEvents().isEmpty()) {
                        eventList.clear();
                        eventList.addAll(res.getEvents());
                        adapter.notifyDataSetChanged();
                        recyclerEvents.setVisibility(View.VISIBLE);
                        txtMessage.setVisibility(View.GONE);
                    } else {
                        recyclerEvents.setVisibility(View.GONE);
                        txtMessage.setText("No upcoming events yet.");
                        txtMessage.setVisibility(View.VISIBLE);
                    }
                } else {
                    recyclerEvents.setVisibility(View.GONE);
                    txtMessage.setText("Failed to fetch events.");
                    txtMessage.setVisibility(View.VISIBLE);
                    String err = "";
                    try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                    Toast.makeText(EventsHolidaysActivity.this, err.isEmpty() ? "Failed to fetch events" : err, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<GetEventsResponse> call, Throwable t) {
                progressBar.setVisibility(View.GONE);
                recyclerEvents.setVisibility(View.GONE);
                txtMessage.setVisibility(View.VISIBLE);
                txtMessage.setText("Network error while fetching events.");
                Toast.makeText(EventsHolidaysActivity.this, "Network error: " + (t.getMessage() != null ? t.getMessage() : ""), Toast.LENGTH_LONG).show();
            }
        });
    }

    private void setupBottomNavigation() {
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav == null) return;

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
                startActivity(new Intent(this, AnnouncementsActivity.class));
                finish();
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
