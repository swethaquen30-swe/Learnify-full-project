package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import android.app.ProgressDialog;
import android.content.SharedPreferences;
import android.util.Log;
import android.widget.AdapterView;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.ArrayList;
import java.util.List;

public class StaffAttendanceActivity extends AppCompatActivity {

    private StudentAttendanceAdapter adapter;
    private List<Student> studentList;

    private String role = "STAFF"; // 🔑 THIS SCREEN IS STAFF ONLY

    // Using default date; no class selection — show all students by default.
    private static final String DEFAULT_DATE = "2024-05-21";


    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_staff_attendance);

        // 🔙 Back arrow → Staff Dashboard
        ImageView backArrow = findViewById(R.id.image_back_arrow);
        backArrow.setOnClickListener(v -> finish());

        // ================= STUDENT LIST =================
        RecyclerView recyclerView = findViewById(R.id.recycler_view_students);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        studentList = new ArrayList<>();
        adapter = new StudentAttendanceAdapter(this, studentList, this::updateSummary);
        recyclerView.setAdapter(adapter);

        // ================= SUBMIT BUTTON =================
        Button submitButton = findViewById(R.id.button_submit_attendance);
        submitButton.setOnClickListener(v -> submitAttendance());

        // Load initial data for all students (no class selection) and default date
        loadStudentsForClass("", DEFAULT_DATE);

        // ================= BOTTOM NAVIGATION (FIX 🔥) =================
        BottomNavigationView bottomNavigationView =
                findViewById(R.id.bottom_navigation_staff_attendance);

        // 🔥 LOAD STAFF TASK BAR (NOT STUDENT)
        bottomNavigationView.getMenu().clear();
        bottomNavigationView.inflateMenu(R.menu.staff_bottom_nav_menu);
        bottomNavigationView.setSelectedItemId(R.id.nav_staff_attendances);

        bottomNavigationView.setOnItemSelectedListener(item -> {
            int id = item.getItemId();

            if (id == R.id.nav_staff_home) {
                finish(); // back to StaffDashboard
                return true;
            }
            else if (id == R.id.nav_staff_attendances) {
                return true; // already here
            }
            else if (id == R.id.nav_staff_chat) {
                startActivity(new Intent(this, CommunityChatActivity.class)
                        .putExtra("ROLE", "STAFF"));
                finish();
                return true;
            }
            else if (id == R.id.nav_staff_profile) {
                startActivity(new Intent(this, StaffProfileActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_staff_logout) {
                showLogoutConfirmationDialog();
                return true;
            }
            return false;
        });

        updateSummary();
    }

    // ================= NETWORKING & SUMMARY =================

    private void loadStudentsForClass(String className, String date) {
        android.app.ProgressDialog progress = new android.app.ProgressDialog(this);
        progress.setMessage("Loading students...");
        progress.setCancelable(false);
        progress.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getStudentsForAttendance(className).enqueue(new retrofit2.Callback<GetStudentsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetStudentsResponse> call, retrofit2.Response<GetStudentsResponse> response) {
                progress.dismiss();
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    studentList.clear();
                    if (response.body().getStudents() == null || response.body().getStudents().isEmpty()) {
                        adapter.notifyDataSetChanged();
                        android.widget.Toast.makeText(StaffAttendanceActivity.this, "No students found for the selected class", android.widget.Toast.LENGTH_LONG).show();
                        return;
                    }
                    for (GetStudentsResponse.StudentJson s : response.body().getStudents()) {
                        // Use id as roll number fallback
                        studentList.add(new Student(s.getId(), s.getFullName(), String.valueOf(s.getId()), "P"));
                    }
                    adapter.notifyDataSetChanged();

                    // Update student count header
                    TextView header = findViewById(R.id.text_student_list_title);
                    if (header != null) header.setText("Student List (" + studentList.size() + ")");

                    // Now load attendance for the selected date
                    loadAttendanceForClassAndDate(className, date);
                } else {
                    android.widget.Toast.makeText(StaffAttendanceActivity.this, "Failed to load students", android.widget.Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetStudentsResponse> call, Throwable t) {
                progress.dismiss();
                android.widget.Toast.makeText(StaffAttendanceActivity.this, "Network error: " + t.getMessage(), android.widget.Toast.LENGTH_LONG).show();
            }
        });
    }

    private void loadAttendanceForClassAndDate(String className, String date) {
        if (className == null || className.isEmpty() || date == null || date.isEmpty()) return;

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getClassAttendance(className, date).enqueue(new retrofit2.Callback<GetClassAttendanceResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetClassAttendanceResponse> call, retrofit2.Response<GetClassAttendanceResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    // Reset all to 'P' by default and then apply records
                    for (Student st : studentList) st.setStatus("P");

                    int present = 0, absent = 0;
                    for (GetClassAttendanceResponse.AttendanceRecord rec : response.body().getAttendance()) {
                        String recStatus = rec.getStatus();
                        if (recStatus != null) {
                            recStatus = recStatus.trim();
                            if (recStatus.equalsIgnoreCase("present")) recStatus = "P";
                            else if (recStatus.equalsIgnoreCase("absent")) recStatus = "A";
                        }
                        for (Student st : studentList) {
                            if (st.getId() == rec.getStudentId()) {
                                st.setStatus(recStatus != null ? recStatus : "A");
                                break;
                            }
                        }
                    }

                    adapter.notifyDataSetChanged();
                    // Also fetch summary from server for accuracy
                    ApiService api2 = ApiClient.getClient().create(ApiService.class);
                    api2.getAttendanceSummary(className, date).enqueue(new Callback<AttendanceSummaryResponse>() {
                        @Override
                        public void onResponse(Call<AttendanceSummaryResponse> call, Response<AttendanceSummaryResponse> response) {
                            if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                                TextView presentTextView = findViewById(R.id.text_present_count);
                                TextView absentTextView = findViewById(R.id.text_absent_count);
                                presentTextView.setText(response.body().getPresent() + " Present");
                                absentTextView.setText(response.body().getAbsent() + " Absent");
                            } else {
                                updateSummary();
                            }
                        }

                        @Override
                        public void onFailure(Call<AttendanceSummaryResponse> call, Throwable t) {
                            updateSummary();
                        }
                    });
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetClassAttendanceResponse> call, Throwable t) {
                android.util.Log.e("StaffAttendance", "getClassAttendance failed", t);
            }
        });
    }

    private void submitAttendance() {
        if (studentList.isEmpty()) {
            android.widget.Toast.makeText(this, "No students to submit", android.widget.Toast.LENGTH_SHORT).show();
            return;
        }

        android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
        int staffId = prefs.getInt("user_id", -1);
        if (staffId == -1) {
            android.widget.Toast.makeText(this, "Invalid staff id", android.widget.Toast.LENGTH_SHORT).show();
            return;
        }

        String className = ""; // no class selection; empty -> server returns all students
        String date = DEFAULT_DATE;

        java.util.List<SubmitAttendanceRequest.AttendanceItem> attendanceItems = new java.util.ArrayList<>();
        for (Student st : studentList) {
            attendanceItems.add(new SubmitAttendanceRequest.AttendanceItem(st.getId(), st.getStatus()));
        }

        SubmitAttendanceRequest req = new SubmitAttendanceRequest(staffId, className, date, attendanceItems);

        android.app.ProgressDialog progress = new android.app.ProgressDialog(this);
        progress.setMessage("Submitting attendance...");
        progress.setCancelable(false);
        progress.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.submitAttendance(req).enqueue(new retrofit2.Callback<GenericResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GenericResponse> call, retrofit2.Response<GenericResponse> response) {
                progress.dismiss();
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    android.widget.Toast.makeText(StaffAttendanceActivity.this, "Attendance submitted successfully", android.widget.Toast.LENGTH_SHORT).show();
                    // Refresh attendance from server
                    loadAttendanceForClassAndDate(className, date);
                } else {
                    android.widget.Toast.makeText(StaffAttendanceActivity.this, "Failed to submit: " + (response.body() != null ? response.body().getMessage() : ""), android.widget.Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GenericResponse> call, Throwable t) {
                progress.dismiss();
                android.widget.Toast.makeText(StaffAttendanceActivity.this, "Network error: " + t.getMessage(), android.widget.Toast.LENGTH_LONG).show();
            }
        });
    }

    private void updateSummary() {
        int presentCount = 0;
        int absentCount = 0;

        for (Student student : studentList) {
            if ("P".equals(student.getStatus())) {
                presentCount++;
            } else {
                absentCount++;
            }
        }

        TextView presentTextView = findViewById(R.id.text_present_count);
        TextView absentTextView = findViewById(R.id.text_absent_count);
        TextView header = findViewById(R.id.text_student_list_title);

        presentTextView.setText(presentCount + " Present");
        absentTextView.setText(absentCount + " Absent");
        if (header != null) header.setText("Student List (" + studentList.size() + ")");
    }

    // ================= LOGOUT =================
    private void showLogoutConfirmationDialog() {
        new AlertDialog.Builder(this)
                .setTitle("Log Out")
                .setMessage("Are you sure you want to log out?")
                .setPositiveButton("Log Out", (dialog, which) -> {
                    startActivity(new Intent(this, LoginActivity.class));
                    finishAffinity();
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
}
