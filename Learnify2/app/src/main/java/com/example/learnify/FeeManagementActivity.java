package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.floatingactionbutton.FloatingActionButton;

import java.util.List;
import android.app.ProgressDialog;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class FeeManagementActivity extends AppCompatActivity {

    private LinearLayout formAddFee;
    private EditText edtStudentName, edtFeeAmount, edtPendingAmount;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_fee_management);

        formAddFee = findViewById(R.id.formAddFee);
        edtStudentName = findViewById(R.id.edtStudentName);
        edtFeeAmount = findViewById(R.id.edtFeeAmount);
        edtPendingAmount = findViewById(R.id.edtPendingAmount);

        FloatingActionButton fabAddFee = findViewById(R.id.fabAddFee);
        fabAddFee.setOnClickListener(v -> {
            if (formAddFee.getVisibility() == View.GONE) {
                formAddFee.setVisibility(View.VISIBLE);
            } else {
                formAddFee.setVisibility(View.GONE);
            }
        });

        Button btnAddFee = findViewById(R.id.btnAddFee);
        RecyclerView rvFees = findViewById(R.id.rvFeesList);
        rvFees.setLayoutManager(new LinearLayoutManager(this));

        List<Fee> fees = new java.util.ArrayList<>();
        FeeRecordAdapter feeAdapter = new FeeRecordAdapter(this, fees);
        rvFees.setAdapter(feeAdapter);

        // Load fees on start
        loadFees("");

        btnAddFee.setOnClickListener(v -> {
            String studentName = edtStudentName.getText().toString().trim();
            String feeAmount = edtFeeAmount.getText().toString().trim();
            String pendingAmount = edtPendingAmount.getText().toString().trim();

            if (studentName.isEmpty() || feeAmount.isEmpty() || pendingAmount.isEmpty()) {
                Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show();
                return;
            }

            AddFeeRequest req = new AddFeeRequest();
            req.setStudentName(studentName);
            try {
                req.setTotalAmount(Double.parseDouble(feeAmount));
                req.setPendingAmount(Double.parseDouble(pendingAmount));
            } catch (NumberFormatException e) {
                Toast.makeText(this, "Enter valid amounts", Toast.LENGTH_SHORT).show();
                return;
            }

            ProgressDialog progressDialog = new ProgressDialog(this);
            progressDialog.setMessage("Adding fee...");
            progressDialog.setCancelable(false);
            progressDialog.show();

            ApiService api = ApiClient.getClient().create(ApiService.class);
            api.addFee(req).enqueue(new Callback<GenericResponse>() {
                @Override
                public void onResponse(Call<GenericResponse> call, Response<GenericResponse> response) {
                    progressDialog.dismiss();
                    if (response.isSuccessful() && response.body() != null) {
                        GenericResponse res = response.body();
                        if (res.isSuccess()) {
                            Toast.makeText(FeeManagementActivity.this, "Fee added successfully", Toast.LENGTH_SHORT).show();
                            edtStudentName.setText("");
                            edtFeeAmount.setText("");
                            edtPendingAmount.setText("");
                            formAddFee.setVisibility(View.GONE);
                            loadFees("");
                        } else {
                            Toast.makeText(FeeManagementActivity.this, "Server: " + res.getMessage(), Toast.LENGTH_LONG).show();
                        }
                    } else {
                        Toast.makeText(FeeManagementActivity.this, "Failed to add fee (server error)", Toast.LENGTH_LONG).show();
                    }
                }

                @Override
                public void onFailure(Call<GenericResponse> call, Throwable t) {
                    progressDialog.dismiss();
                    String msg = "Network error: " + t.getMessage();
                    if (t instanceof java.net.SocketTimeoutException) {
                        msg = "Request timed out. Please try again.";
                    } else if (t instanceof java.net.ConnectException) {
                        msg = "Unable to connect to server. Check server URL or network.";
                    }
                    Toast.makeText(FeeManagementActivity.this, msg, Toast.LENGTH_LONG).show();
                }
            });
        });

        findViewById(R.id.imgBack).setOnClickListener(v -> finish());

        setupBottomNavigation();

        // Filter Chip handling
        com.google.android.material.chip.Chip chipAll = findViewById(R.id.chipAll);
        com.google.android.material.chip.Chip chipPaid = findViewById(R.id.chipPaid);
        com.google.android.material.chip.Chip chipPending = findViewById(R.id.chipPending);

        chipAll.setOnClickListener(v -> loadFees(""));
        chipPaid.setOnClickListener(v -> loadFees("Paid"));
        chipPending.setOnClickListener(v -> loadFees("Pending"));
    }

    private void loadFees(String status) {
        ProgressDialog progressDialog = new ProgressDialog(this);
        progressDialog.setMessage("Loading fees...");
        progressDialog.setCancelable(false);
        progressDialog.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getFees(status).enqueue(new Callback<GetFeesResponse>() {
            @Override
            public void onResponse(Call<GetFeesResponse> call, Response<GetFeesResponse> response) {
                progressDialog.dismiss();
                if (response.isSuccessful() && response.body() != null) {
                    GetFeesResponse res = response.body();
                    if (res.isSuccess() && res.getFees() != null) {
                        androidx.recyclerview.widget.RecyclerView rvFees = findViewById(R.id.rvFeesList);
                        if (rvFees.getAdapter() instanceof FeeRecordAdapter) {
                            FeeRecordAdapter adapter = (FeeRecordAdapter) rvFees.getAdapter();
                            adapter.setFees(res.getFees());
                        }
                    } else {
                        Toast.makeText(FeeManagementActivity.this, "No fees found", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    String errorBody = null;
                    try { errorBody = response.errorBody() != null ? response.errorBody().string() : ""; } catch (Exception ignored) {}
                    Toast.makeText(FeeManagementActivity.this, "Failed to load fees: " + errorBody, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<GetFeesResponse> call, Throwable t) {
                progressDialog.dismiss();
                String msg = "Network error: " + t.getMessage();
                if (t instanceof java.net.SocketTimeoutException) {
                    msg = "Request timed out. Please try again.";
                } else if (t instanceof java.net.ConnectException) {
                    msg = "Unable to connect to server. Check server URL or network.";
                }
                Toast.makeText(FeeManagementActivity.this, msg, Toast.LENGTH_LONG).show();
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
