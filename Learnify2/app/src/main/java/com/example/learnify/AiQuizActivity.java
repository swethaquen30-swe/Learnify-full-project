package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class AiQuizActivity extends AppCompatActivity {

    private retrofit2.Call<GetQuizSubjectsResponse> subjectsCall;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ai_quiz);

        // --- Header Navigation ---
        ImageView imgBack = findViewById(R.id.imgBack);
        imgBack.setOnClickListener(v -> finish());

        // --- Spinner Setup ---
        Spinner spinnerSubject = findViewById(R.id.spinnerSubjectAi);
        Spinner spinnerLevel = findViewById(R.id.spinnerLevel);

        ArrayAdapter<CharSequence> levelAdapter = ArrayAdapter.createFromResource(this,
                R.array.quiz_levels, android.R.layout.simple_spinner_item);
        levelAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerLevel.setAdapter(levelAdapter);

        // populate subjects from server
        Button btnStartQuiz = findViewById(R.id.btnStartQuiz);
        btnStartQuiz.setEnabled(false);
        ApiService api = ApiClient.getClient().create(ApiService.class);
        subjectsCall = api.getQuizSubjects();
        subjectsCall.enqueue(new retrofit2.Callback<GetQuizSubjectsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetQuizSubjectsResponse> call, retrofit2.Response<GetQuizSubjectsResponse> response) {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    java.util.List<String> subjects = response.body().getSubjects();
                    if (subjects != null && !subjects.isEmpty()) {
                        java.util.ArrayList<String> subjectsWithPrompt = new java.util.ArrayList<>();
                        subjectsWithPrompt.add("Select Subject");
                        subjectsWithPrompt.addAll(subjects);
                        ArrayAdapter<String> subjAdapter = new ArrayAdapter<>(AiQuizActivity.this, android.R.layout.simple_spinner_item, subjectsWithPrompt);
                        subjAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
                        spinnerSubject.setAdapter(subjAdapter);
                        btnStartQuiz.setEnabled(true);
                    } else {
                        // no subjects - show simple dialog
                        new androidx.appcompat.app.AlertDialog.Builder(AiQuizActivity.this)
                                .setTitle("No subjects")
                                .setMessage("No subjects available for AI quiz (need at least 5 questions per subject). Add more questions to the server first.")
                                .setPositiveButton("OK", (d, w) -> d.dismiss())
                                .show();
                    }
                } else {
                    new androidx.appcompat.app.AlertDialog.Builder(AiQuizActivity.this)
                            .setTitle("Failed")
                            .setMessage("Could not fetch subjects from server")
                            .setPositiveButton("OK", (d, w) -> d.dismiss())
                            .show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetQuizSubjectsResponse> call, Throwable t) {
                if (call.isCanceled() || isFinishing() || isDestroyed()) {
                    return;
                }
                new androidx.appcompat.app.AlertDialog.Builder(AiQuizActivity.this)
                        .setTitle("Network error")
                        .setMessage(t.getMessage())
                        .setPositiveButton("OK", (d, w) -> d.dismiss())
                        .show();
            }
        });

        // --- Button to Start Quiz ---
        btnStartQuiz.setOnClickListener(v -> {
            String subject = (String) spinnerSubject.getSelectedItem();
            String level = (String) spinnerLevel.getSelectedItem();
            if (subject == null || subject.equals("Select Subject")) {
                Toast.makeText(AiQuizActivity.this, "Please select a subject", Toast.LENGTH_SHORT).show();
                return;
            }
            Intent intent = new Intent(AiQuizActivity.this, QuizPlayerActivity.class);
            intent.putExtra("subject", subject);
            intent.putExtra("difficulty", level);
            startActivity(intent);
        });

        // --- Bottom Navigation ---
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_ai_quiz);

        bottomNavigationView.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_home) {
                startActivity(new Intent(this, StudentDashboardActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_ai_quiz) {
                // Already here
                return true;
            } else if (id == R.id.nav_community) {
                startActivity(new Intent(this, CommunityChatActivity.class).putExtra("ROLE", "STUDENT"));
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

    @Override
    protected void onDestroy() {
        if (subjectsCall != null) {
            subjectsCall.cancel();
            subjectsCall = null;
        }
        super.onDestroy();
    }
}
