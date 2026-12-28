package com.example.learnify;

import android.app.ProgressDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;

public class UploadMaterialActivity extends AppCompatActivity {

    private Uri selectedFileUri = null;
    private TextView tvSelectedFile;
    private EditText etTitle, etSubject, etClass;
    private StudyMaterialAdapter adapter;

    private final ActivityResultLauncher<String> filePicker = registerForActivityResult(
            new ActivityResultContracts.GetContent(),
            uri -> {
                if (uri != null) {
                    // Validate MIME / extension for PDF; allow selecting from gallery/file managers
                    String mime = null;
                    try { mime = getContentResolver().getType(uri); } catch (Exception ignored) {}
                    String name = getFileNameFromUri(uri);
                    boolean isPdf = false;
                    if (mime != null && mime.equalsIgnoreCase("application/pdf")) isPdf = true;
                    if (!isPdf && name != null && name.toLowerCase().endsWith(".pdf")) isPdf = true;

                    if (!isPdf) {
                        selectedFileUri = null;
                        tvSelectedFile.setText("No file selected");
                        android.widget.Toast.makeText(this, "Please select a PDF file", android.widget.Toast.LENGTH_LONG).show();
                    } else {
                        selectedFileUri = uri;
                        tvSelectedFile.setText(name != null ? name : "Selected PDF");
                    }
                }
            }
    );

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_upload_material);

        ImageView imgBack = findViewById(R.id.imgBack);
        imgBack.setOnClickListener(v -> finish());

        Button btnSelect = findViewById(R.id.button_select_file);
        Button btnUpload = findViewById(R.id.button_upload);
        tvSelectedFile = findViewById(R.id.text_selected_file);

        etTitle = findViewById(R.id.et_title);
        etSubject = findViewById(R.id.et_subject);
        etClass = findViewById(R.id.et_class);

        RecyclerView recyclerView = findViewById(R.id.recycler_view_materials);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        adapter = new StudyMaterialAdapter(this, new ArrayList<>());
        recyclerView.setAdapter(adapter);

        btnSelect.setOnClickListener(v -> {
            // Only PDFs
            filePicker.launch("application/pdf");
        });

        btnUpload.setOnClickListener(v -> uploadSelectedFile());

        // If user enters a class name, auto-load materials for that class when focus leaves
        etClass.setOnFocusChangeListener((v, hasFocus) -> {
            if (!hasFocus) {
                String cls = etClass.getText() != null ? etClass.getText().toString().trim() : "";
                if (!cls.isEmpty()) loadMaterialsForClass(cls);
            }
        });

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_staff_home);
        bottomNavigationView.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_staff_home) {
                startActivity(new Intent(this, StaffDashboardActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_staff_attendances) {
                startActivity(new Intent(this, StaffAttendanceActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_staff_chat) {
                startActivity(new Intent(this, CommunityChatActivity.class).putExtra("ROLE", "STAFF"));
                finish();
                return true;
            } else if (id == R.id.nav_staff_profile) {
                startActivity(new Intent(this, StaffProfileActivity.class));
                finish();
                return true;
            }
            return false;
        });
    }

    private void uploadSelectedFile() {
        String title = etTitle.getText() != null ? etTitle.getText().toString().trim() : "";
        String subject = etSubject.getText() != null ? etSubject.getText().toString().trim() : "";
        String className = etClass.getText() != null ? etClass.getText().toString().trim() : "";

        if (title.isEmpty() || subject.isEmpty() || className.isEmpty()) {
            Toast.makeText(this, "Please fill title, subject and class", Toast.LENGTH_SHORT).show();
            return;
        }
        if (selectedFileUri == null) {
            Toast.makeText(this, "Please select a PDF file", Toast.LENGTH_SHORT).show();
            return;
        }

        // get logged-in user id
        int userId = getSharedPreferences("learnify_prefs", MODE_PRIVATE).getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User session missing", Toast.LENGTH_SHORT).show();
            return;
        }

        ProgressDialog progress = new ProgressDialog(this);
        progress.setMessage("Uploading...");
        progress.setCancelable(false);
        progress.show();

        try {
            InputStream is = getContentResolver().openInputStream(selectedFileUri);
            byte[] bytes = toByteArray(is);
            String fileName = getFileNameFromUri(selectedFileUri);
            if (fileName == null) fileName = "upload.pdf";

            RequestBody fileBody = RequestBody.create(MediaType.parse("application/pdf"), bytes);
            MultipartBody.Part part = MultipartBody.Part.createFormData("pdf", fileName, fileBody);

            RequestBody titlePart = RequestBody.create(MediaType.parse("text/plain"), title);
            RequestBody subjectPart = RequestBody.create(MediaType.parse("text/plain"), subject);
            RequestBody classPart = RequestBody.create(MediaType.parse("text/plain"), className);
            RequestBody uploadedByPart = RequestBody.create(MediaType.parse("text/plain"), String.valueOf(userId));

            ApiService api = ApiClient.getClient().create(ApiService.class);
            api.uploadStudyMaterial(part, titlePart, subjectPart, classPart, uploadedByPart).enqueue(new retrofit2.Callback<GenericResponse>() {
                @Override
                public void onResponse(retrofit2.Call<GenericResponse> call, retrofit2.Response<GenericResponse> response) {
                    progress.dismiss();
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        Toast.makeText(UploadMaterialActivity.this, "Upload successful", Toast.LENGTH_SHORT).show();
                        // refresh list
                        loadMaterialsForClass(className);
                        // clear fields
                        etTitle.setText("");
                        etSubject.setText("");
                        tvSelectedFile.setText("No file selected");
                        selectedFileUri = null;
                    } else {
                        String msg = "Upload failed";
                        if (response.body() != null) msg = response.body().getMessage();
                        Toast.makeText(UploadMaterialActivity.this, msg, Toast.LENGTH_LONG).show();
                    }
                }

                @Override
                public void onFailure(retrofit2.Call<GenericResponse> call, Throwable t) {
                    progress.dismiss();
                    Log.e("UploadMaterial", "upload failed", t);
                    Toast.makeText(UploadMaterialActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_LONG).show();
                }
            });

        } catch (Exception ex) {
            progress.dismiss();
            Log.e("UploadMaterial", "file read error", ex);
            Toast.makeText(this, "Failed to read selected file", Toast.LENGTH_LONG).show();
        }
    }

    private void loadMaterialsForClass(String className) {
        if (className == null || className.isEmpty()) return;
        ProgressDialog progress = new ProgressDialog(this);
        progress.setMessage("Loading materials...");
        progress.setCancelable(false);
        progress.show();

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.getStudyMaterials(className, "All").enqueue(new retrofit2.Callback<GetStudyMaterialsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetStudyMaterialsResponse> call, retrofit2.Response<GetStudyMaterialsResponse> response) {
                progress.dismiss();
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    List<StudyMaterial> list = new ArrayList<>();
                    if (response.body().getMaterials() != null) {
                        for (GetStudyMaterialsResponse.Material m : response.body().getMaterials()) {
                            list.add(new StudyMaterial(m.getId(), m.getTitle(), m.getSubject(), m.getType(), m.getDownloadUrl()));
                        }
                    }
                    adapter.setData(list);
                } else {
                    Toast.makeText(UploadMaterialActivity.this, "No materials found", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetStudyMaterialsResponse> call, Throwable t) {
                progress.dismiss();
                Log.e("UploadMaterial", "load materials failed", t);
                Toast.makeText(UploadMaterialActivity.this, "Failed to load materials: " + t.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }

    private byte[] toByteArray(InputStream is) throws Exception {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        int nRead;
        byte[] data = new byte[16384];
        while ((nRead = is.read(data, 0, data.length)) != -1) {
            buffer.write(data, 0, nRead);
        }
        buffer.flush();
        return buffer.toByteArray();
    }

    private String getFileNameFromUri(Uri uri) {
        String name = null;
        try (android.database.Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int idx = cursor.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) name = cursor.getString(idx);
            }
        } catch (Exception ignored) {}
        return name;
    }
}
