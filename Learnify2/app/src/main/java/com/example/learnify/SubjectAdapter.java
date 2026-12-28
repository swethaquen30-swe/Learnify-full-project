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

public class SubjectAdapter extends RecyclerView.Adapter<SubjectAdapter.ViewHolder> {

    private final List<Subject> subjectList;
    private final Context context;

    public SubjectAdapter(Context context, List<Subject> subjectList) {
        this.context = context;
        this.subjectList = subjectList;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_subject_card, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Subject subject = subjectList.get(position);

        holder.subjectName.setText(subject.getSubjectName());
        holder.teacherAndSchedule.setText(subject.getTeacherName() + " • " + subject.getSchedule());
        holder.progressPercentage.setText(subject.getProgress() + "%");
        holder.progressBar.setProgress(subject.getProgress());
        holder.subjectIcon.setImageResource(subject.getIcon());
        holder.subjectIcon.setBackgroundResource(subject.getIconBg());

        // You can add logic here to change progress bar color based on subject or progress
    }

    @Override
    public int getItemCount() {
        return subjectList.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView subjectIcon;
        TextView subjectName, teacherAndSchedule, progressPercentage;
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
