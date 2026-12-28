
package com.example.learnify;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

public class ClassesAdapter extends RecyclerView.Adapter<ClassesAdapter.ViewHolder> {

    private final List<Subject> subjects;

    public ClassesAdapter(List<Subject> subjects) {
        this.subjects = subjects;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_subject_card, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Subject subject = subjects.get(position);

        holder.subjectName.setText(subject.getSubjectName());
        String teacher = subject.getTeacherName();
        String schedule = subject.getSchedule();
        if ((teacher == null || teacher.isEmpty()) && (schedule == null || schedule.isEmpty())) {
            holder.teacherAndSchedule.setVisibility(View.GONE);
        } else {
            holder.teacherAndSchedule.setVisibility(View.VISIBLE);
            if (teacher == null || teacher.isEmpty()) {
                holder.teacherAndSchedule.setText(schedule);
            } else if (schedule == null || schedule.isEmpty()) {
                holder.teacherAndSchedule.setText(teacher);
            } else {
                holder.teacherAndSchedule.setText(String.format("%s • %s", teacher, schedule));
            }
        }
        holder.progressPercentage.setText(String.format("%d%%", subject.getProgress()));
        holder.progressBar.setProgress(subject.getProgress());
        // Only set icon if valid resource provided
        if (subject.getIcon() != 0) holder.subjectIcon.setImageResource(subject.getIcon());
        if (subject.getIconBg() != 0) holder.subjectIcon.setBackgroundResource(subject.getIconBg());
    }

    @Override
    public int getItemCount() {
        return subjects != null ? subjects.size() : 0;
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView subjectIcon;
        TextView subjectName;
        TextView teacherAndSchedule;
        TextView progressPercentage;
        ProgressBar progressBar;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            subjectIcon = itemView.findViewById(R.id.imgSubjectIcon);
            subjectName = itemView.findViewById(R.id.txtSubjectName);
            teacherAndSchedule = itemView.findViewById(R.id.txtTeacherAndSchedule);
            progressPercentage = itemView.findViewById(R.id.txtProgressPercentage);
            progressBar = itemView.findViewById(R.id.progressBarSubject);
        }
    }
}
