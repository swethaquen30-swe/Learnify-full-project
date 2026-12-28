package com.example.learnify;

import androidx.appcompat.app.AppCompatActivity;
import android.app.DatePickerDialog;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AddEventActivity extends AppCompatActivity {

    private TextInputEditText edtName, edtDesc, edtDate;
    private MaterialButton btnSave;
    private boolean isSaving = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_event);

        edtName = findViewById(R.id.eventNameEditText);
        edtDesc = findViewById(R.id.edtDescription);
        edtDate = findViewById(R.id.edtDate);
        btnSave = findViewById(R.id.btnSaveEvent);

        findViewById(R.id.imgBack).setOnClickListener(v -> finish());

        edtDate.setOnClickListener(v -> showDatePicker());

        btnSave.setOnClickListener(v -> {
            if (isSaving) return; // prevent double clicks
            String title = edtName.getText() == null ? "" : edtName.getText().toString().trim();
            String desc = edtDesc.getText() == null ? "" : edtDesc.getText().toString().trim();
            String date = edtDate.getText() == null ? "" : edtDate.getText().toString().trim();
            String type = findViewById(R.id.radioHoliday).isSelected() ? "Holiday" : "Event";

            // Determine radio selection properly
            boolean holidayChecked = findViewById(R.id.radioHoliday) != null && ((com.google.android.material.radiobutton.MaterialRadioButton)findViewById(R.id.radioHoliday)).isChecked();
            boolean eventChecked = findViewById(R.id.radioEvent) != null && ((com.google.android.material.radiobutton.MaterialRadioButton)findViewById(R.id.radioEvent)).isChecked();
            if (title.isEmpty() || date.isEmpty() || (!holidayChecked && !eventChecked)) {
                Toast.makeText(AddEventActivity.this, "Please fill title, date and type", Toast.LENGTH_SHORT).show();
                return;
            }
            type = holidayChecked ? "Holiday" : "Event";

            sendAddEventRequest(title, desc, date, type);
        });
    }

    private void showDatePicker() {
        final Calendar c = Calendar.getInstance();
        int yy = c.get(Calendar.YEAR);
        int mm = c.get(Calendar.MONTH);
        int dd = c.get(Calendar.DAY_OF_MONTH);
        DatePickerDialog dpd = new DatePickerDialog(this, (view, year, month, dayOfMonth) -> {
            Calendar selected = Calendar.getInstance();
            selected.set(year, month, dayOfMonth);
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
            edtDate.setText(sdf.format(selected.getTime()));
        }, yy, mm, dd);
        dpd.show();
    }

    private void sendAddEventRequest(String title, String desc, String date, String type) {
        isSaving = true;
        btnSave.setEnabled(false);

        AddEventRequest req = new AddEventRequest();
        req.setTitle(title);
        req.setDescription(desc);
        req.setEventDate(date);
        req.setType(type);
        // TODO: Use actual admin id when available; using 1 as fallback
        req.setCreatedBy(1);

        ApiService api = ApiClient.getClient().create(ApiService.class);
        api.addEvent(req).enqueue(new Callback<GenericResponse>() {
            @Override
            public void onResponse(Call<GenericResponse> call, Response<GenericResponse> response) {
                isSaving = false;
                btnSave.setEnabled(true);
                if (response.isSuccessful() && response.body() != null) {
                    GenericResponse res = response.body();
                    if (res.isSuccess()) {
                        Toast.makeText(AddEventActivity.this, "Event added", Toast.LENGTH_SHORT).show();
                        setResult(RESULT_OK);
                        finish();
                    } else {
                        Toast.makeText(AddEventActivity.this, res.getMessage(), Toast.LENGTH_LONG).show();
                    }
                } else {
                    String err = "Failed to add event";
                    try { if (response.errorBody() != null) err = response.errorBody().string(); } catch (Exception ignored) {}
                    Toast.makeText(AddEventActivity.this, err, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<GenericResponse> call, Throwable t) {
                isSaving = false;
                btnSave.setEnabled(true);
                Toast.makeText(AddEventActivity.this, "Network failure: " + (t.getMessage() != null ? t.getMessage() : ""), Toast.LENGTH_LONG).show();
            }
        });
    }
}
