package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class ForgotPasswordActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_password);

        // --- Button OnClick Listener ---
        Button btnResetPassword = findViewById(R.id.btnResetPassword);
        btnResetPassword.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String email = ((android.widget.EditText)findViewById(R.id.edtEmailUsername)).getText() == null ? "" : ((android.widget.EditText)findViewById(R.id.edtEmailUsername)).getText().toString().trim();
                String newPassword = ((android.widget.EditText)findViewById(R.id.edtNewPassword)).getText() == null ? "" : ((android.widget.EditText)findViewById(R.id.edtNewPassword)).getText().toString();
                String confirmPassword = ((android.widget.EditText)findViewById(R.id.edtConfirmNewPassword)).getText() == null ? "" : ((android.widget.EditText)findViewById(R.id.edtConfirmNewPassword)).getText().toString();

                if (email.isEmpty() || newPassword.isEmpty() || confirmPassword.isEmpty()) {
                    android.widget.Toast.makeText(ForgotPasswordActivity.this, "Please fill all fields", android.widget.Toast.LENGTH_SHORT).show();
                    return;
                }

                if (!newPassword.equals(confirmPassword)) {
                    android.widget.Toast.makeText(ForgotPasswordActivity.this, "Passwords do not match", android.widget.Toast.LENGTH_SHORT).show();
                    return;
                }

                // Disable button and show progress
                btnResetPassword.setEnabled(false);
                final android.app.ProgressDialog progress = new android.app.ProgressDialog(ForgotPasswordActivity.this);
                progress.setMessage("Resetting password...");
                progress.setCancelable(false);
                progress.show();

                ResetPasswordRequest req = new ResetPasswordRequest();
                req.setEmail(email);
                req.setNewPassword(newPassword);
                req.setConfirmPassword(confirmPassword);

                ApiService api = ApiClient.getClient().create(ApiService.class);
                api.resetPassword(req).enqueue(new retrofit2.Callback<GenericResponse>() {
                    @Override
                    public void onResponse(retrofit2.Call<GenericResponse> call, retrofit2.Response<GenericResponse> response) {
                        progress.dismiss();
                        btnResetPassword.setEnabled(true);
                        try {
                            if (response.isSuccessful() && response.body() != null) {
                                GenericResponse res = response.body();
                                if (res.isSuccess()) {
                                    android.widget.Toast.makeText(ForgotPasswordActivity.this, "Password reset successful", android.widget.Toast.LENGTH_SHORT).show();
                                    // Navigate back to login
                                    Intent intent = new Intent(ForgotPasswordActivity.this, LoginActivity.class);
                                    startActivity(intent);
                                    finish();
                                } else {
                                    android.widget.Toast.makeText(ForgotPasswordActivity.this, res.getMessage(), android.widget.Toast.LENGTH_LONG).show();
                                }
                            } else {
                                String err = "Failed to reset password";
                                try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                                android.widget.Toast.makeText(ForgotPasswordActivity.this, err, android.widget.Toast.LENGTH_LONG).show();
                            }
                        } catch (Exception ex) {
                            android.util.Log.e("ForgotPassword", "onResponse", ex);
                            android.widget.Toast.makeText(ForgotPasswordActivity.this, "An error occurred", android.widget.Toast.LENGTH_LONG).show();
                        }
                    }

                    @Override
                    public void onFailure(retrofit2.Call<GenericResponse> call, Throwable t) {
                        progress.dismiss();
                        btnResetPassword.setEnabled(true);
                        android.util.Log.e("ForgotPassword", "onFailure", t);
                        android.widget.Toast.makeText(ForgotPasswordActivity.this, "Network failure: " + (t.getMessage() != null ? t.getMessage() : ""), android.widget.Toast.LENGTH_LONG).show();
                    }
                });
            }
        });

        // --- Back to Log In OnClick Listener ---
        TextView txtBackToLogin = findViewById(R.id.txtBackToLogin);
        txtBackToLogin.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // Navigate back to LoginActivity
                Intent intent = new Intent(ForgotPasswordActivity.this, LoginActivity.class);
                startActivity(intent);
                finish(); // Finish this activity
            }
        });
    }
}
