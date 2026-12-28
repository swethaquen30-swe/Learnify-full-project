package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.List;

public class MyClassesActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_my_classes);

        // Back button
        ImageView backBtn = findViewById(R.id.imgBack);
        backBtn.setOnClickListener(v -> finish());

        // Class Details
        TextView txtGradeAndSection = findViewById(R.id.txtGradeAndSection);
        TextView txtClassTeacher = findViewById(R.id.txtClassTeacher);
        TextView txtTotalStudents = findViewById(R.id.txtTotalStudents);

        // In a real app, you'd fetch this data from a backend
        txtGradeAndSection.setText("Grade 10 – Section A");
        txtClassTeacher.setText("Class Teacher: Mrs. Sarah Johnson");
        txtTotalStudents.setText("Total Students: 36");

        // Setup RecyclerView
        RecyclerView recyclerSubjects = findViewById(R.id.recyclerSubjects);
        recyclerSubjects.setLayoutManager(new LinearLayoutManager(this));

        // Progress controls
        final android.widget.ProgressBar progressBar = findViewById(R.id.progressBar);
        final android.widget.TextView txtLoading = findViewById(R.id.txtLoading);

        // Adapter with empty list — will populate after network call
        final java.util.List<Subject> subjects = new java.util.ArrayList<>();
        final ClassesAdapter adapter = new ClassesAdapter(subjects);
        recyclerSubjects.setAdapter(adapter);

        // Fetch current logged-in user id from prefs
        android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) {
            // No session, redirect to login
            android.widget.Toast.makeText(this, "User session not found. Please log in again.", android.widget.Toast.LENGTH_LONG).show();
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }

        // Show loading
        progressBar.setVisibility(android.view.View.VISIBLE);
        txtLoading.setVisibility(android.view.View.VISIBLE);

        // Step 1: fetch class for this student
        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getMyClass(userId).enqueue(new retrofit2.Callback<GetMyClassResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetMyClassResponse> call, retrofit2.Response<GetMyClassResponse> response) {
                progressBar.setVisibility(android.view.View.GONE);
                txtLoading.setVisibility(android.view.View.GONE);
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        GetMyClassResponse res = response.body();
                        if (res.isSuccess() && res.getClassInfo() != null) {
                            ClassInfo ci = res.getClassInfo();
                            txtGradeAndSection.setText(String.format("%s – %s", ci.getGrade(), ci.getSection()));
                            txtClassTeacher.setText("Class Teacher: " + ci.getClassTeacher());
                            txtTotalStudents.setText("Total Students: " + ci.getTotalStudents());

                            // Now fetch subjects for this class id
                            fetchSubjectsForClass(ci.getId(), subjects, adapter, progressBar, txtLoading);
                        } else {
                            // class not found — try fallback: use user's profile.class_name to fetch subjects
                            txtClassTeacher.setText("Class Teacher: -");
                            txtTotalStudents.setText("Total Students: -");
                            final String fallbackMsg = res.getMessage() != null ? res.getMessage() : "No class found.";
                            txtLoading.setText(fallbackMsg);
                            txtLoading.setVisibility(android.view.View.VISIBLE);

                            // Attempt user profile fallback
                            api.getUserProfile(userId).enqueue(new retrofit2.Callback<UserProfileResponse>() {
                                @Override
                                public void onResponse(retrofit2.Call<UserProfileResponse> call, retrofit2.Response<UserProfileResponse> response2) {
                                    try {
                                        if (response2.isSuccessful() && response2.body() != null && response2.body().isSuccess() && response2.body().getUser() != null) {
                                            String clsName = response2.body().getUser().getClassName();
                                            if (clsName != null && !clsName.trim().isEmpty()) {
                                                txtGradeAndSection.setText(clsName.trim());
                                                fetchSubjectsByClassName(clsName.trim(), subjects, adapter, progressBar, txtLoading);
                                                return;
                                            }
                                        }
                                        txtLoading.setText(fallbackMsg);
                                        txtLoading.setVisibility(android.view.View.VISIBLE);
                                    } catch (Exception ex) {
                                        android.util.Log.e("MyClasses", "onResponseProfileFallback", ex);
                                        txtLoading.setText(fallbackMsg);
                                        txtLoading.setVisibility(android.view.View.VISIBLE);
                                    }
                                }

                                @Override
                                public void onFailure(retrofit2.Call<UserProfileResponse> call, Throwable t) {
                                    txtLoading.setText(fallbackMsg);
                                    txtLoading.setVisibility(android.view.View.VISIBLE);
                                    android.util.Log.e("MyClasses", "onFailureProfileFallback", t);
                                }
                            });
                        }
                    } else {
                        String err = "Failed to fetch class info";
                        try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                        txtLoading.setText(err);
                        txtLoading.setVisibility(android.view.View.VISIBLE);
                    }
                } catch (Exception ex) {
                    android.util.Log.e("MyClasses", "onResponse", ex);
                    txtLoading.setText("An error occurred while loading class information.");
                    txtLoading.setVisibility(android.view.View.VISIBLE);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetMyClassResponse> call, Throwable t) {
                progressBar.setVisibility(android.view.View.GONE);
                txtLoading.setText("Network error while fetching class info.");
                txtLoading.setVisibility(android.view.View.VISIBLE);
                android.util.Log.e("MyClasses", "onFailure", t);
            }
        });

        // Bottom Navigation
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_home); // Set initial selection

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
                startActivity(new Intent(this, StudentProfileActivity.class));
                finish();
                return true;
            }
            return false;
        });
    }

    // Fetch subjects from server and map to Subject model used by the RecyclerView adapter
    private void fetchSubjectsForClass(int classId, final java.util.List<Subject> targetList, final ClassesAdapter adapter, final android.widget.ProgressBar progressBar, final android.widget.TextView txtLoading) {
        progressBar.setVisibility(android.view.View.VISIBLE);
        txtLoading.setVisibility(android.view.View.VISIBLE);
        txtLoading.setText("Loading classes…");

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getMySubjects(classId).enqueue(new retrofit2.Callback<GetMySubjectsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetMySubjectsResponse> call, retrofit2.Response<GetMySubjectsResponse> response) {
                progressBar.setVisibility(android.view.View.GONE);
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        GetMySubjectsResponse res = response.body();
                        if (res.isSuccess() && res.getSubjects() != null && !res.getSubjects().isEmpty()) {
                            targetList.clear();
                            for (SubjectItem si : res.getSubjects()) {
                                String teacher = si.getTeacherName();
                                String schedule = si.getSchedule();
                                // If both teacher and schedule are missing, use created_at as a simple subtitle
                                if ((teacher == null || teacher.isEmpty()) && (schedule == null || schedule.isEmpty())) {
                                    schedule = si.getCreatedAt();
                                }
                                targetList.add(new Subject(si.getSubjectName(), teacher, schedule, si.getProgress(), 0, 0));
                            }
                            adapter.notifyDataSetChanged();
                            txtLoading.setVisibility(android.view.View.GONE);
                        } else {
                            txtLoading.setText(res.getMessage() != null ? res.getMessage() : "No subjects found for this class.");
                            txtLoading.setVisibility(android.view.View.VISIBLE);
                        }
                    } else {
                        String err = "Failed to fetch subjects";
                        try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                        txtLoading.setText(err);
                        txtLoading.setVisibility(android.view.View.VISIBLE);
                    }
                } catch (Exception ex) {
                    android.util.Log.e("MyClasses", "onResponseSubjects", ex);
                    txtLoading.setText("An error occurred while loading subjects.");
                    txtLoading.setVisibility(android.view.View.VISIBLE);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetMySubjectsResponse> call, Throwable t) {
                progressBar.setVisibility(android.view.View.GONE);
                txtLoading.setText("Network error while fetching subjects.");
                txtLoading.setVisibility(android.view.View.VISIBLE);
                android.util.Log.e("MyClasses", "onFailureSubjects", t);
            }
        });
    }

    // Fetch subjects by class name (fallback when class id can't be resolved)
    private void fetchSubjectsByClassName(String className, final java.util.List<Subject> targetList, final ClassesAdapter adapter, final android.widget.ProgressBar progressBar, final android.widget.TextView txtLoading) {
        progressBar.setVisibility(android.view.View.VISIBLE);
        txtLoading.setVisibility(android.view.View.VISIBLE);
        txtLoading.setText("Loading classes…");

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getMySubjectsByClassName(className).enqueue(new retrofit2.Callback<GetMySubjectsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetMySubjectsResponse> call, retrofit2.Response<GetMySubjectsResponse> response) {
                progressBar.setVisibility(android.view.View.GONE);
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        GetMySubjectsResponse res = response.body();
                        if (res.isSuccess() && res.getSubjects() != null && !res.getSubjects().isEmpty()) {
                            targetList.clear();
                            for (SubjectItem si : res.getSubjects()) {
                                String teacher = si.getTeacherName();
                                String schedule = si.getSchedule();
                                if ((teacher == null || teacher.isEmpty()) && (schedule == null || schedule.isEmpty())) {
                                    schedule = si.getCreatedAt();
                                }
                                targetList.add(new Subject(si.getSubjectName(), teacher, schedule, si.getProgress(), 0, 0));
                            }
                            adapter.notifyDataSetChanged();
                            txtLoading.setVisibility(android.view.View.GONE);
                        } else {
                            txtLoading.setText(res.getMessage() != null ? res.getMessage() : "No subjects found for this class.");
                            txtLoading.setVisibility(android.view.View.VISIBLE);
                        }
                    } else {
                        String err = "Failed to fetch subjects";
                        try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                        txtLoading.setText(err);
                        txtLoading.setVisibility(android.view.View.VISIBLE);
                    }
                } catch (Exception ex) {
                    android.util.Log.e("MyClasses", "onResponseSubjectsByName", ex);
                    txtLoading.setText("An error occurred while loading subjects.");
                    txtLoading.setVisibility(android.view.View.VISIBLE);
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetMySubjectsResponse> call, Throwable t) {
                progressBar.setVisibility(android.view.View.GONE);
                txtLoading.setText("Network error while fetching subjects.");
                txtLoading.setVisibility(android.view.View.VISIBLE);
                android.util.Log.e("MyClasses", "onFailureSubjectsByName", t);
            }
        });
    }
}
