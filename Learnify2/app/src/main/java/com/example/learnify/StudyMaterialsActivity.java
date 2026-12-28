package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.ProgressBar;
import android.widget.Spinner;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;

import java.util.ArrayList;
import java.util.List;

public class StudyMaterialsActivity extends AppCompatActivity {

    private StudyMaterialAdapter adapter;
    private ProgressBar progressBar;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_study_materials);

        RecyclerView recyclerView = findViewById(R.id.recyclerStudyMaterials);
        progressBar = findViewById(R.id.progressBar);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        adapter = new StudyMaterialAdapter(this, new ArrayList<>());
        recyclerView.setAdapter(adapter);

        // Set up chip filtering
        ChipGroup chipGroup = findViewById(R.id.chipGroup);
        chipGroup.setOnCheckedChangeListener((group, checkedId) -> {
            Chip chip = findViewById(checkedId);
            String subject = chip != null ? chip.getText().toString() : "All";
            // If 'All' selected, request all subjects
            if ("All".equalsIgnoreCase(subject)) subject = "All";
            loadMaterials(subject);
        });

        // Load all materials initially
        loadMaterials("All");

        // Bottom Navigation
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_home);
        bottomNavigationView.setOnItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.nav_home) {
                startActivity(new Intent(this, StudentDashboardActivity.class));
                finish();
                return true;
            } else if (itemId == R.id.nav_ai_quiz) {
                startActivity(new Intent(this, AiQuizActivity.class));
                finish();
                return true;
            } else if (itemId == R.id.nav_community) {
                startActivity(new Intent(this, StudentCommunityActivity.class));
                finish();
                return true;
            } else if (itemId == R.id.nav_profile) {
                startActivity(new Intent(this, StudentProfileActivity.class));
                finish();
                return true;
            }
            return false;
        });

    }

    private void loadMaterials(String subject) {
        ProgressBar progressBar = findViewById(R.id.progressBar);
        RecyclerView recyclerView = findViewById(R.id.recyclerStudyMaterials);
        progressBar.setVisibility(android.view.View.VISIBLE);
        recyclerView.setVisibility(android.view.View.GONE);

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getStudyMaterials("", subject == null ? "All" : subject).enqueue(new retrofit2.Callback<GetStudyMaterialsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetStudyMaterialsResponse> call, retrofit2.Response<GetStudyMaterialsResponse> response) {
                progressBar.setVisibility(android.view.View.GONE);
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    java.util.List<StudyMaterial> list = new java.util.ArrayList<>();
                    if (response.body().getMaterials() != null) {
                        for (GetStudyMaterialsResponse.Material m : response.body().getMaterials()) {
                            list.add(new StudyMaterial(m.getId(), m.getTitle(), m.getSubject(), m.getType(), m.getDownloadUrl()));
                        }
                    }
                    adapter.setData(list);
                    recyclerView.setVisibility(list.isEmpty() ? android.view.View.GONE : android.view.View.VISIBLE);
                } else {
                    recyclerView.setVisibility(android.view.View.GONE);
                    android.widget.Toast.makeText(StudyMaterialsActivity.this, "No materials found", android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetStudyMaterialsResponse> call, Throwable t) {
                progressBar.setVisibility(android.view.View.GONE);
                recyclerView.setVisibility(android.view.View.GONE);
                android.util.Log.e("StudyMaterials", "Failed to load materials", t);
                android.widget.Toast.makeText(StudyMaterialsActivity.this, "Failed to load materials: " + t.getMessage(), android.widget.Toast.LENGTH_LONG).show();
            }
        });
    }
}

