package com.example.learnify;

import android.content.Intent;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.SpannableString;
import android.text.style.ForegroundColorSpan;
import android.text.style.StyleSpan;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

public class LoginActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);

        // --- Role Spinner Setup ---
        Spinner spinnerRole = findViewById(R.id.spinnerRole);
        ArrayAdapter<CharSequence> adapter = ArrayAdapter.createFromResource(this,
                R.array.roles_array, android.R.layout.simple_spinner_item);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerRole.setAdapter(adapter);

        // --- Button OnClick Listener ---
        Button btnLogin = findViewById(R.id.btnLogin);
        btnLogin.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                android.app.ProgressDialog progress = null;
                try {
                    String selectedRole = spinnerRole.getSelectedItem().toString();
                    String email = ((android.widget.EditText)findViewById(R.id.edtEmail)).getText().toString().trim();
                    String password = ((android.widget.EditText)findViewById(R.id.edtPassword)).getText().toString();

                    if (email.isEmpty() || password.isEmpty()) {
                        Toast.makeText(LoginActivity.this, "Please enter email and password", Toast.LENGTH_SHORT).show();
                        return;
                    }

                    LoginRequest req = new LoginRequest();
                    req.setEmail(email);
                    req.setPassword(password);
                    req.setRole(selectedRole);
                    // Enable debug while diagnosing login failures. Remove or set false in production.
                    req.setDebug(true);

                    progress = new android.app.ProgressDialog(LoginActivity.this);
                    progress.setMessage("Logging in...");
                    progress.setCancelable(false);
                    progress.show();

                    // If running on a physical device, ensure base URL points to your PC's IP (not emulator host)
                    boolean isEmulator = android.os.Build.FINGERPRINT.contains("generic") || android.os.Build.MODEL.contains("Emulator") || android.os.Build.MODEL.contains("Android SDK built for x86");
                    String baseUrl = ApiClient.getBaseUrl();
                    if (!isEmulator && (baseUrl.contains("10.0.2.2") || baseUrl.contains("172."))) {
                        // Informative hint for developer / QA
                        Toast.makeText(LoginActivity.this, "Warning: API base URL may be emulator-only. Use your PC IP (http://<ip>/Learnify/) and call ApiClient.setBaseUrl(...) before login.", Toast.LENGTH_LONG).show();
                    }

                    // Check network connectivity before attempting login
                    android.net.ConnectivityManager cm = (android.net.ConnectivityManager) getSystemService(android.content.Context.CONNECTIVITY_SERVICE);
                    android.net.NetworkInfo activeNetwork = cm != null ? cm.getActiveNetworkInfo() : null;
                    if (activeNetwork == null || !activeNetwork.isConnected()) {
                        safeDismiss(progress);
                        Toast.makeText(LoginActivity.this, "No internet connection. Please check your network and try again.", Toast.LENGTH_LONG).show();
                        return;
                    }

                    // Quick server ping (short timeout) to fail fast on unreachable API
                    performPingAndLogin(req, progress);
                } catch (Exception e) {
                    safeDismiss(progress);
                    android.util.Log.e("LoginActivity", "onClick error", e);
                    Toast.makeText(LoginActivity.this, "An unexpected error occurred. Please try again.", Toast.LENGTH_LONG).show();
                }
            }
        });

        // --- Premium Button OnClick Listener ---
        Button btnPremium = findViewById(R.id.btnPremium);
        btnPremium.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(LoginActivity.this, SubscriptionActivity.class);
                startActivity(intent);
            }
        });

        // --- Navigation to Forgot Password Screen ---
        TextView txtForgotPassword = findViewById(R.id.txtForgotPassword);
        txtForgotPassword.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(LoginActivity.this, ForgotPasswordActivity.class);
                startActivity(intent);
            }
        });
    }

    // Perform a quick ping (short timeout) to ensure the API server is reachable before attempting login
    private void performPingAndLogin(LoginRequest req, android.app.ProgressDialog progress) {
        try {
        final String pingUrl = ApiClient.getBaseUrl() + "ping.php";
        okhttp3.OkHttpClient pingClient = new okhttp3.OkHttpClient.Builder()
                .connectTimeout(5, java.util.concurrent.TimeUnit.SECONDS)
                .readTimeout(5, java.util.concurrent.TimeUnit.SECONDS)
                .build();

        okhttp3.Request pingReq = new okhttp3.Request.Builder().url(pingUrl).get().build();
        pingClient.newCall(pingReq).enqueue(new okhttp3.Callback() {
            @Override
            public void onFailure(okhttp3.Call call, final java.io.IOException e) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        safeDismiss(progress);
                        String msg = "Server unreachable. Please check API URL or ensure server is running.";
                        if (BuildConfig.DEBUG) msg += " (" + pingUrl + ") - " + e.getMessage();
                        Toast.makeText(LoginActivity.this, msg, Toast.LENGTH_LONG).show();
                    }
                });
            }

            @Override
            public void onResponse(okhttp3.Call call, final okhttp3.Response response) throws java.io.IOException {
                if (!response.isSuccessful()) {
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                                safeDismiss(progress);
                                String msg = "Server responded but ping failed: " + response.code();
                                if (BuildConfig.DEBUG) msg += " " + response.message();
                                Toast.makeText(LoginActivity.this, msg, Toast.LENGTH_LONG).show();
                            }
                    });
                    return;
                }

                // Ping succeeded -> proceed with the original login request
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        ApiService api = ApiClient.getClient().create(ApiService.class);
                        api.login(req).enqueue(new retrofit2.Callback<LoginResponse>() {
                            @Override
                            public void onResponse(retrofit2.Call<LoginResponse> call, retrofit2.Response<LoginResponse> response) {
                                safeDismiss(progress);
                                try {
                                    if (response.isSuccessful() && response.body() != null) {
                                        LoginResponse res = response.body();
                                        if (res.isSuccess()) {
                                            // Persist user id and role for later API calls
                                            try {
                                                int userId = res.getUserId();
                                                String role = res.getRole() != null ? res.getRole().trim() : "";
                                                android.content.SharedPreferences prefs = getSharedPreferences("learnify_prefs", MODE_PRIVATE);
                                                android.content.SharedPreferences.Editor editor = prefs.edit();
                                                editor.putInt("user_id", userId);
                                                editor.putString("role", role);
                                                editor.apply();

                                                if (role.equalsIgnoreCase("admin")) {
                                                    startActivity(new Intent(LoginActivity.this, AdminDashboardActivity.class));
                                                } else if (role.equalsIgnoreCase("student")) {
                                                    startActivity(new Intent(LoginActivity.this, StudentDashboardActivity.class));
                                                } else if (role.equalsIgnoreCase("staff")) {
                                                    startActivity(new Intent(LoginActivity.this, StaffDashboardActivity.class));
                                                } else {
                                                    Toast.makeText(LoginActivity.this, "Login successful: " + role, Toast.LENGTH_SHORT).show();
                                                }
                                                finish();
                                            } catch (Exception e) {
                                                android.util.Log.e("LoginActivity", "Failed to save login state", e);
                                                Toast.makeText(LoginActivity.this, "Login failed: unable to save session", Toast.LENGTH_LONG).show();
                                            }
                                        } else {
                                            String msg = res.getMessage() != null ? res.getMessage() : "Invalid credentials";
                                            Toast.makeText(LoginActivity.this, msg, Toast.LENGTH_LONG).show();
                                        }
                                    } else {
                                        // Try to read the error body for details
                                        String err = "";
                                        try {
                                            if (response.errorBody() != null) err = response.errorBody().string();
                                        } catch (Exception e) {
                                            err = response.message();
                                        }
                                        String messageToShow = err != null && !err.isEmpty() ? err : (response.message() != null ? response.message() : "Invalid credentials");
                                        Toast.makeText(LoginActivity.this, messageToShow, Toast.LENGTH_LONG).show();
                                    }
                                } catch (Exception ex) {
                                    // Unexpected (parsing / null) - log and show message
                                    android.util.Log.e("LoginActivity", "onResponse error", ex);
                                    Toast.makeText(LoginActivity.this, "An error occurred: " + ex.getMessage(), Toast.LENGTH_LONG).show();
                                }
                            }

                            @Override
                            public void onFailure(retrofit2.Call<LoginResponse> call, Throwable t) {
                                safeDismiss(progress);
                                android.util.Log.e("LoginActivity", "onFailure", t);

                                String messageToShow;
                                String endpoint = "";
                                try {
                                    if (call != null && call.request() != null && call.request().url() != null) {
                                        endpoint = call.request().url().toString();
                                        android.util.Log.d("LoginActivity", "Failed endpoint: " + endpoint);
                                    }
                                } catch (Exception e) {
                                    android.util.Log.d("LoginActivity", "Failed to read request URL", e);
                                }

                                if (t instanceof java.net.SocketTimeoutException) {
                                    messageToShow = "Request timed out while contacting server. Ensure the API is reachable (try opening in a browser) and try again.";
                                    if (BuildConfig.DEBUG && !endpoint.isEmpty()) {
                                        messageToShow += " (" + endpoint + ")";
                                    }
                                } else if (t instanceof java.net.UnknownHostException || t instanceof java.net.ConnectException) {
                                    messageToShow = "Unable to reach server. Check your network and app API URL.";
                                    if (BuildConfig.DEBUG && !endpoint.isEmpty()) {
                                        messageToShow += " (" + endpoint + ")";
                                    }
                                } else if (t instanceof javax.net.ssl.SSLHandshakeException) {
                                    messageToShow = "Secure connection to server failed. Please check server SSL configuration.";
                                } else {
                                    String msg = t.getMessage() != null ? t.getMessage() : "Network error";
                                    messageToShow = "Request failed: " + msg;
                                }

                                Toast.makeText(LoginActivity.this, messageToShow, Toast.LENGTH_LONG).show();
                            }
                        });
                    }
                });
            }
        });
        } catch (final Exception ex) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    safeDismiss(progress);
                    android.util.Log.e("LoginActivity", "performPingAndLogin error", ex);
                    String msg = "An error occurred while preparing login. Please try again.";
                    if (BuildConfig.DEBUG) msg += " " + ex.getMessage();
                    Toast.makeText(LoginActivity.this, msg, Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    // Safely dismiss a ProgressDialog guarding against leaked window or destroyed activity
    private void safeDismiss(final android.app.ProgressDialog dialog) {
        if (dialog == null) return;
        try {
            if (!isFinishing() && !isDestroyed()) {
                if (dialog.isShowing()) dialog.dismiss();
            } else {
                // Activity finishing/destroyed — attempt dismiss but ignore exceptions
                if (dialog.isShowing()) dialog.dismiss();
            }
        } catch (IllegalArgumentException | java.lang.IllegalStateException | android.view.WindowManager.BadTokenException e) {
            try {
                dialog.dismiss();
            } catch (Exception ignored) { }
        }
    }
}
