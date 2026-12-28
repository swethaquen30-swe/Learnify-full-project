package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetStudentsResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("students")
    private List<StudentJson> students;

    public boolean isSuccess() { return success; }
    public List<StudentJson> getStudents() { return students; }

    public static class StudentJson {
        private int id;
        @SerializedName("full_name")
        private String fullName;

        public int getId() { return id; }
        public String getFullName() { return fullName; }
    }
}