package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class ScoreActivity extends AppCompatActivity {

    private TextView txtSubject, txtScore, txtRemark;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_score);

        // Back button
        ImageView imgBack = findViewById(R.id.imgBack);
        imgBack.setOnClickListener(v -> finish());

        // Views
        txtSubject = findViewById(R.id.txtSubject);
        txtScore = findViewById(R.id.txtScore);
        txtRemark = findViewById(R.id.txtRemark);

        // Get data from QuizPlayerActivity
        Intent intent = getIntent();
        int score = intent.getIntExtra("score", 0);
        int total = intent.getIntExtra("total", 0);
        String subject = intent.getStringExtra("subject");

        // Set values
        txtSubject.setText(subject);
        txtScore.setText(score + " / " + total);

        // Simple remark logic
        if (score >= 4) {
            txtRemark.setText("Excellent work! 🎉");
        } else if (score >= 2) {
            txtRemark.setText("Good effort 👍");
        } else {
            txtRemark.setText("Keep practicing 💪");
        }

        // Bottom Navigation
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_ai_quiz);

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
}
