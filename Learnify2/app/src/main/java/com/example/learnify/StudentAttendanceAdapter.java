package com.example.learnify;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

public class StudentAttendanceAdapter extends RecyclerView.Adapter<StudentAttendanceAdapter.ViewHolder> {

    private final List<Student> studentList;
    private final Context context;
    private final Runnable updateSummaryCallback;

    public StudentAttendanceAdapter(Context context, List<Student> studentList, Runnable updateSummaryCallback) {
        this.context = context;
        this.studentList = studentList;
        this.updateSummaryCallback = updateSummaryCallback;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_student_attendance, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Student student = studentList.get(position);
        holder.studentName.setText(student.getName());
        holder.rollNo.setText("Roll No. " + student.getRollNo());

        updatePillSelection(holder, student.getStatus());

        holder.presentPill.setOnClickListener(v -> {
            student.setStatus("P");
            updatePillSelection(holder, "P");
            updateSummaryCallback.run();
        });

        holder.absentPill.setOnClickListener(v -> {
            student.setStatus("A");
            updatePillSelection(holder, "A");
            updateSummaryCallback.run();
        });
    }

    private void updatePillSelection(ViewHolder holder, String status) {
        if ("P".equals(status)) {
            holder.presentPill.setBackgroundResource(R.drawable.bg_present_pill);
            holder.presentPill.setTextColor(ContextCompat.getColor(context, R.color.present_green_dark));
            holder.absentPill.setBackgroundResource(R.drawable.bg_unselected_pill);
            holder.absentPill.setTextColor(ContextCompat.getColor(context, R.color.secondary_text));
        } else {
            holder.presentPill.setBackgroundResource(R.drawable.bg_unselected_pill);
            holder.presentPill.setTextColor(ContextCompat.getColor(context, R.color.secondary_text));
            holder.absentPill.setBackgroundResource(R.drawable.bg_absent_pill);
            holder.absentPill.setTextColor(ContextCompat.getColor(context, R.color.absent_red_dark));
        }
    }

    @Override
    public int getItemCount() {
        return studentList.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView studentName, rollNo;
        TextView presentPill, absentPill;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            studentName = itemView.findViewById(R.id.text_student_name);
            rollNo = itemView.findViewById(R.id.text_roll_no);
            presentPill = itemView.findViewById(R.id.pill_present);
            absentPill = itemView.findViewById(R.id.pill_absent);
        }
    }
}
