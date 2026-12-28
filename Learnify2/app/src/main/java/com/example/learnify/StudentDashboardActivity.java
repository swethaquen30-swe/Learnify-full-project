package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.widget.ImageView;
import android.widget.Toast;
import android.widget.TextView;
import android.content.SharedPreferences;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class StudentDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_student_dashboard);

        // Dummy role check
        String userRole = "student"; // In a real app, get this from a session or intent
        if (!"student".equals(userRole)) {
            Toast.makeText(this, "Access denied — students only.", Toast.LENGTH_SHORT).show();
            // Redirect to a default activity if the role is not student
            // For example, back to LoginActivity
            // startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }

        // Attendance percent TextView
        TextView txtAttendancePercent = findViewById(R.id.txtAttendancePercent);

        // Fetch logged-in user id from prefs and request student's attendance percent
        android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId != -1) {
            ApiService api = ApiClient.getClient().create(ApiService.class);
            api.getStudentAttendance(userId).enqueue(new retrofit2.Callback<GetAttendanceOverallResponse>() {
                @Override
                public void onResponse(retrofit2.Call<GetAttendanceOverallResponse> call, retrofit2.Response<GetAttendanceOverallResponse> response) {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        double percent = response.body().getPercent();
                        String percentText = (percent % 1 == 0) ? String.format("%d%%", (int)percent) : String.format("%.1f%%", percent);
                        txtAttendancePercent.setText(percentText);
                    } else {
                        txtAttendancePercent.setText("—");
                    }
                }
                @Override
                public void onFailure(retrofit2.Call<GetAttendanceOverallResponse> call, Throwable t) {
                    txtAttendancePercent.setText("—");
                    Log.e("StudentDashboard", "getStudentAttendance onFailure", t);
                }
            });
        } else {
            txtAttendancePercent.setText("—");
        }


        CardView myClassesCard = findViewById(R.id.cardMyClasses);
        myClassesCard.setOnClickListener(v -> {
            startActivity(new Intent(StudentDashboardActivity.this, MyClassesActivity.class));
        });

        CardView studyMaterialsCard = findViewById(R.id.cardStudyMaterials);
        studyMaterialsCard.setOnClickListener(v -> {
            startActivity(new Intent(StudentDashboardActivity.this, StudyMaterialsActivity.class));
        });

        CardView aiQuizCard = findViewById(R.id.cardAiQuiz);
        aiQuizCard.setOnClickListener(v -> {
            startActivity(new Intent(StudentDashboardActivity.this, AiQuizActivity.class));
        });

        CardView notificationsCard = findViewById(R.id.cardNotifications);
        notificationsCard.setOnClickListener(v -> {
            startActivity(new Intent(StudentDashboardActivity.this, NotificationActivity.class));
        });

        ImageView logoutIcon = findViewById(R.id.imgLogout);
        logoutIcon.setOnClickListener(v -> {
            Intent intent = new Intent(StudentDashboardActivity.this, LoginActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finish();
        });

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_home);

        bottomNavigationView.setOnItemSelectedListener(item -> {
            int itemId = item.getItemId();

            if (itemId == R.id.nav_home) {
                return true;
            }
            else if (itemId == R.id.nav_ai_quiz) {
                startActivity(new Intent(this, AiQuizActivity.class));
                finish();
                return true;
            }
            else if (itemId == R.id.nav_community) {
                startActivity(new Intent(this, StudentCommunityActivity.class));
                finish();
                return true;
            }
            else if (itemId == R.id.nav_profile) {
                startActivity(new Intent(this, StudentProfileActivity.class));
                finish();
                return true;
            }

            return false;
        });
    }
}
