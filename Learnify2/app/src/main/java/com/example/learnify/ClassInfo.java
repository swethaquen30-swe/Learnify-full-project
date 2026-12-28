package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class ClassInfo {
    @SerializedName("id")
    private int id;

    @SerializedName("grade")
    private String grade;

    @SerializedName("section")
    private String section;

    @SerializedName("class_teacher")
    private String classTeacher;

    @SerializedName("total_students")
    private int totalStudents;

    public int getId() { return id; }
    public String getGrade() { return grade != null ? grade : ""; }
    public String getSection() { return section != null ? section : ""; }
    public String getClassTeacher() { return classTeacher != null ? classTeacher : ""; }
    public int getTotalStudents() { return totalStudents; }
}