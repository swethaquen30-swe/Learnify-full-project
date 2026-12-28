package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class SubjectItem {
    @SerializedName("subject_name")
    private String subjectName;

    @SerializedName("teacher_name")
    private String teacherName;

    @SerializedName("schedule")
    private String schedule;

    @SerializedName("created_at")
    private String createdAt;

    @SerializedName("progress")
    private int progress;

    public String getSubjectName() { return subjectName != null ? subjectName : ""; }
    public String getTeacherName() { return teacherName != null ? teacherName : ""; }
    public String getSchedule() { return schedule != null ? schedule : ""; }
    public String getCreatedAt() { return createdAt != null ? createdAt : ""; }
    public int getProgress() { return progress; }
}