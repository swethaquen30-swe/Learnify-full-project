package com.example.learnify;

import android.app.DatePickerDialog;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.DatePicker;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Spinner;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import android.app.ProgressDialog;
import android.widget.Toast;

public class ManageUsersActivity extends AppCompatActivity {

    private View formContainer;
    private LinearLayout studentFields, staffFields;
    private EditText edtStudentName, edtStudentEmail, edtStudentPhone, edtStudentClass, edtStudentDoj, edtStudentPassword, edtStudentConfirmPassword;
    private EditText edtStaffName, edtStaffEmail, edtStaffPhone, edtStaffSubject, edtStaffDoj, edtStaffPassword, edtStaffConfirmPassword;
    private Spinner spinnerStudentGender, spinnerStaffGender;
    private ManageUserAdapter adapter;
    private List<User> userList = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manage_users);

        // ---------- View bindings ----------
        formContainer = findViewById(R.id.formContainer);
        studentFields = findViewById(R.id.studentFields);
        staffFields = findViewById(R.id.staffFields);

        // Student fields
        edtStudentName = findViewById(R.id.edtStudentName);
        edtStudentEmail = findViewById(R.id.edtStudentEmail);
        edtStudentPhone = findViewById(R.id.edtStudentPhone);
        edtStudentClass = findViewById(R.id.edtStudentClass);
        spinnerStudentGender = findViewById(R.id.spinnerStudentGender);
        edtStudentDoj = findViewById(R.id.edtStudentDoj);
        edtStudentPassword = findViewById(R.id.edtStudentPassword);
        edtStudentConfirmPassword = findViewById(R.id.edtStudentConfirmPassword);

        // Staff fields
        edtStaffName = findViewById(R.id.edtStaffName);
        edtStaffEmail = findViewById(R.id.edtStaffEmail);
        edtStaffPhone = findViewById(R.id.edtStaffPhone);
        edtStaffSubject = findViewById(R.id.edtStaffSubject);
        spinnerStaffGender = findViewById(R.id.spinnerStaffGender);
        edtStaffDoj = findViewById(R.id.edtStaffDoj);
        edtStaffPassword = findViewById(R.id.edtStaffPassword);
        edtStaffConfirmPassword = findViewById(R.id.edtStaffConfirmPassword);


        Spinner spinnerRole = findViewById(R.id.spinnerRole);
        Button btnSave = findViewById(R.id.btnSave);
        Button btnCancel = findViewById(R.id.btnCancel);

        RecyclerView recyclerView = findViewById(R.id.recyclerViewUsers);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        adapter = new ManageUserAdapter(userList);
        recyclerView.setAdapter(adapter);

        // ---------- Back button ----------
        View backBtn = findViewById(R.id.imgBack);
        if (backBtn != null) {
            backBtn.setOnClickListener(v -> finish());
        }

        // ---------- Role Spinner ----------
        ArrayAdapter<String> roleAdapter = new ArrayAdapter<>(
                this,
                android.R.layout.simple_spinner_dropdown_item,
                new String[]{"Select Role", "Student", "Staff"}
        );
        spinnerRole.setAdapter(roleAdapter);

        // --- Gender Spinners ---
        ArrayAdapter<CharSequence> genderAdapter = ArrayAdapter.createFromResource(
                this,
                R.array.gender_array,
                android.R.layout.simple_spinner_item
        );
        genderAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerStudentGender.setAdapter(genderAdapter);
        spinnerStaffGender.setAdapter(genderAdapter);

        // --- Date of Joining Pickers ---
        edtStudentDoj.setOnClickListener(v -> showDatePickerDialog(edtStudentDoj));
        edtStaffDoj.setOnClickListener(v -> showDatePickerDialog(edtStaffDoj));


        spinnerRole.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                if (position == 1) { // Student
                    studentFields.setVisibility(View.VISIBLE);
                    staffFields.setVisibility(View.GONE);
                } else if (position == 2) { // Staff
                    staffFields.setVisibility(View.VISIBLE);
                    studentFields.setVisibility(View.GONE);
                } else {
                    studentFields.setVisibility(View.GONE);
                    staffFields.setVisibility(View.GONE);
                }
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) { }
        });

        // ---------- FAB (+) ----------
        View fab = findViewById(R.id.fabAddUser);
        if (fab != null) {
            fab.setOnClickListener(v -> formContainer.setVisibility(View.VISIBLE));
        }

        // ---------- Cancel ----------
        btnCancel.setOnClickListener(v -> formContainer.setVisibility(View.GONE));

        // ---------- Save (backend-ready) ----------
        btnSave.setOnClickListener(v -> {
            saveUser(spinnerRole.getSelectedItem().toString());
        });

        // ---------- Bottom Navigation ----------
        setupBottomNavigation();

        // Load users from backend
        loadUsers();
    }

    private void saveUser(String role) {
        // Client-side validation
        if (role.equals("Select Role")) {
            Toast.makeText(this, "Please select a role", Toast.LENGTH_SHORT).show();
            return;
        }

        // Build request object
        AddUserRequest req = new AddUserRequest();
        req.setRole(role);

        if (role.equals("Student")) {
            String name = edtStudentName.getText().toString().trim();
            String email = edtStudentEmail.getText().toString().trim();
            String password = edtStudentPassword.getText().toString().trim();
            String confirm = edtStudentConfirmPassword.getText().toString().trim();

            if (name.isEmpty() || email.isEmpty() || password.isEmpty()) {
                Toast.makeText(this, "Please fill name, email and password", Toast.LENGTH_SHORT).show();
                return;
            }
            if (!password.equals(confirm)) {
                Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
                return;
            }

            req.setFullName(name);
            req.setEmail(email);
            req.setPhone(edtStudentPhone.getText().toString().trim());
            req.setClassName(edtStudentClass.getText().toString().trim());
            req.setGender(spinnerStudentGender.getSelectedItem().toString());
            req.setDateOfJoining(edtStudentDoj.getText().toString().trim());
            req.setPassword(password);
        } else if (role.equals("Staff")) {
            String name = edtStaffName.getText().toString().trim();
            String email = edtStaffEmail.getText().toString().trim();
            String password = edtStaffPassword.getText().toString().trim();
            String confirm = edtStaffConfirmPassword.getText().toString().trim();

            if (name.isEmpty() || email.isEmpty() || password.isEmpty()) {
                Toast.makeText(this, "Please fill name, email and password", Toast.LENGTH_SHORT).show();
                return;
            }
            if (!password.equals(confirm)) {
                Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
                return;
            }

            req.setFullName(name);
            req.setEmail(email);
            req.setPhone(edtStaffPhone.getText().toString().trim());
            req.setSubject(edtStaffSubject.getText().toString().trim());
            req.setGender(spinnerStaffGender.getSelectedItem().toString());
            req.setDateOfJoining(edtStaffDoj.getText().toString().trim());
            req.setPassword(password);
        }

        ProgressDialog progressDialog = new ProgressDialog(this);
        progressDialog.setMessage("Saving user...");
        progressDialog.setCancelable(false);
        progressDialog.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.addUser(req).enqueue(new Callback<AddUserResponse>() {
            @Override
            public void onResponse(Call<AddUserResponse> call, Response<AddUserResponse> response) {
                progressDialog.dismiss();
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        AddUserResponse res = response.body();
                        if (res.isSuccess()) {
                            // Refresh from backend to get server-assigned fields (id etc.)
                            clearForm();
                            formContainer.setVisibility(View.GONE);
                            Toast.makeText(ManageUsersActivity.this, "User added successfully", Toast.LENGTH_SHORT).show();
                            loadUsers();
                        } else {
                            Toast.makeText(ManageUsersActivity.this, "Error: " + res.getMessage(), Toast.LENGTH_LONG).show();
                        }
                    } else {
                        String errorBody = response.errorBody() != null ? response.errorBody().string() : "Unknown error";
                        Toast.makeText(ManageUsersActivity.this, "Server error: " + errorBody, Toast.LENGTH_LONG).show();
                    }
                } catch (Exception e) {
                    Toast.makeText(ManageUsersActivity.this, "Error: " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<AddUserResponse> call, Throwable t) {
                progressDialog.dismiss();
                Toast.makeText(ManageUsersActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }

    private void clearForm() {
        edtStudentName.setText("");
        edtStudentEmail.setText("");
        edtStudentPhone.setText("");
        edtStudentClass.setText("");
        edtStudentDoj.setText("");
        edtStudentPassword.setText("");
        edtStudentConfirmPassword.setText("");

        edtStaffName.setText("");
        edtStaffEmail.setText("");
        edtStaffPhone.setText("");
        edtStaffSubject.setText("");
        edtStaffDoj.setText("");
        edtStaffPassword.setText("");
        edtStaffConfirmPassword.setText("");
    }

    private void showDatePickerDialog(final EditText editText) {
        final Calendar c = Calendar.getInstance();
        int year = c.get(Calendar.YEAR);
        int month = c.get(Calendar.MONTH);
        int day = c.get(Calendar.DAY_OF_MONTH);

        DatePickerDialog datePickerDialog = new DatePickerDialog(this,
                (view, year1, monthOfYear, dayOfMonth) -> editText.setText(dayOfMonth + "/" + (monthOfYear + 1) + "/" + year1),
                year, month, day);
        datePickerDialog.show();
    }

    private void loadUsers() {
        ProgressDialog progressDialog = new ProgressDialog(this);
        progressDialog.setMessage("Loading users...");
        progressDialog.setCancelable(false);
        progressDialog.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getUsers().enqueue(new Callback<GetUsersResponse>() {
            @Override
            public void onResponse(Call<GetUsersResponse> call, Response<GetUsersResponse> response) {
                progressDialog.dismiss();
                if (response.isSuccessful() && response.body() != null) {
                    GetUsersResponse res = response.body();
                    if (res.isSuccess() && res.getUsers() != null) {
                        userList.clear();
                        userList.addAll(res.getUsers());
                        adapter.notifyDataSetChanged();
                    } else {
                        Toast.makeText(ManageUsersActivity.this, "No users found", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    String errorBody = null;
                    try { errorBody = response.errorBody() != null ? response.errorBody().string() : ""; } catch (Exception ignored) {}
                    Toast.makeText(ManageUsersActivity.this, "Failed to load users: " + errorBody, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<GetUsersResponse> call, Throwable t) {
                progressDialog.dismiss();
                Toast.makeText(ManageUsersActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }

    private void setupBottomNavigation() {
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav == null) return;

        bottomNav.setSelectedItemId(R.id.nav_manage_users);

        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();

            if (id == R.id.nav_admin_home) {
                startActivity(new Intent(this, AdminDashboardActivity.class));
                finish();
                return true;
            }
            else if (id == R.id.nav_manage_users) {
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
