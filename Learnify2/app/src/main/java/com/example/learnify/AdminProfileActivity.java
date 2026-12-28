package com.example.learnify;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;

import java.util.Locale;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AdminProfileActivity extends AppCompatActivity {

    private static final String TAG = "AdminProfileActivity";
    private static final String PREFS_NAME = "learnify_prefs";

    private TextView txtAdminInitials, txtAdminName, txtAdminRole;
    private TextView txtEmailValue, txtPhoneValue, txtGenderValue, txtDojValue;
    private TextView txtProfileError;
    private View rowGender, rowDoj;
    private ProgressBar progressProfile;
    private Call<UserProfileResponse> profileCall;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_profile);

        ImageView imgBack = findViewById(R.id.imgBack);
        imgBack.setOnClickListener(v -> finish());

        txtAdminInitials = findViewById(R.id.txtAdminInitials);
        txtAdminName = findViewById(R.id.txtAdminName);
        txtAdminRole = findViewById(R.id.txtAdminRole);
        txtEmailValue = findViewById(R.id.txtEmailValue);
        txtPhoneValue = findViewById(R.id.txtPhoneValue);
        txtGenderValue = findViewById(R.id.txtGenderValue);
        txtDojValue = findViewById(R.id.txtDojValue);
        txtProfileError = findViewById(R.id.txtProfileError);
        rowGender = findViewById(R.id.rowGender);
        rowDoj = findViewById(R.id.rowDoj);
        progressProfile = findViewById(R.id.progressProfile);

        MaterialButton btnLogout = findViewById(R.id.btnLogout);
        btnLogout.setOnClickListener(v -> showLogoutConfirmationDialog());

        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        String savedRole = prefs.getString("role", "");
        if (savedRole != null && !savedRole.trim().isEmpty()) {
            txtAdminRole.setText(savedRole.trim());
        }

        if (userId <= 0) {
            Toast.makeText(this, "User session not found. Please log in again.", Toast.LENGTH_LONG).show();
            navigateToLoginAndClearTask();
            return;
        }

        fetchAdminProfile(userId);
    }

    private void fetchAdminProfile(int userId) {
        progressProfile.setVisibility(View.VISIBLE);
        txtProfileError.setVisibility(View.GONE);

        ApiService api = ApiClient.getClient().create(ApiService.class);
        profileCall = api.getUserProfile(userId);
        profileCall.enqueue(new Callback<UserProfileResponse>() {
            @Override
            public void onResponse(Call<UserProfileResponse> call, Response<UserProfileResponse> response) {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                progressProfile.setVisibility(View.GONE);

                if (response.isSuccessful() && response.body() != null
                        && response.body().isSuccess() && response.body().getUser() != null) {
                    bindProfile(response.body().getUser());
                } else {
                    String msg = (response.body() != null && response.body().getMessage() != null
                            && !response.body().getMessage().trim().isEmpty())
                            ? response.body().getMessage().trim()
                            : "Failed to load profile.";
                    showError(msg);
                }
            }

            @Override
            public void onFailure(Call<UserProfileResponse> call, Throwable t) {
                if (call.isCanceled() || isFinishing() || isDestroyed()) {
                    return;
                }
                progressProfile.setVisibility(View.GONE);
                Log.e(TAG, "getUserProfile failed", t);
                showError("Network error while loading profile.");
            }
        });
    }

    private void bindProfile(User user) {
        String name = safeTrim(user.getFullName());
        String role = safeTrim(user.getRole());
        String email = safeTrim(user.getEmail());
        String phone = safeTrim(user.getPhone());
        String gender = safeTrim(user.getGender());
        String doj = safeTrim(user.getDateOfJoining());

        txtAdminName.setText(name.isEmpty() ? "—" : name);
        txtAdminInitials.setText(buildInitials(name));
        if (!role.isEmpty()) {
            txtAdminRole.setText(role);
        }

        txtEmailValue.setText(email.isEmpty() ? "—" : email);
        txtPhoneValue.setText(phone.isEmpty() ? "—" : phone);

        if (!gender.isEmpty()) {
            txtGenderValue.setText(gender);
            rowGender.setVisibility(View.VISIBLE);
        } else {
            rowGender.setVisibility(View.GONE);
        }

        if (!doj.isEmpty()) {
            txtDojValue.setText(doj);
            rowDoj.setVisibility(View.VISIBLE);
        } else {
            rowDoj.setVisibility(View.GONE);
        }
    }

    private void showError(String message) {
        txtProfileError.setText(message);
        txtProfileError.setVisibility(View.VISIBLE);
    }

    private void showLogoutConfirmationDialog() {
        if (isFinishing() || isDestroyed()) {
            return;
        }
        new AlertDialog.Builder(this)
                .setTitle("Log Out")
                .setMessage("Are you sure you want to log out?")
                .setPositiveButton("Log Out", (dialog, which) -> {
                    getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit().clear().apply();
                    navigateToLoginAndClearTask();
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    private void navigateToLoginAndClearTask() {
        Intent intent = new Intent(this, LoginActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finishAffinity();
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }

    private String buildInitials(String fullName) {
        if (fullName.isEmpty()) {
            return "AD";
        }
        String[] parts = fullName.split("\\s+");
        if (parts.length >= 2 && !parts[0].isEmpty() && !parts[1].isEmpty()) {
            return ("" + parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase(Locale.US);
        }
        if (parts[0].length() >= 2) {
            return parts[0].substring(0, 2).toUpperCase(Locale.US);
        }
        return parts[0].substring(0, 1).toUpperCase(Locale.US);
    }

    @Override
    protected void onDestroy() {
        if (profileCall != null) {
            profileCall.cancel();
            profileCall = null;
        }
        super.onDestroy();
    }
}
