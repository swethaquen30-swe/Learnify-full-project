package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetAttendanceByDateResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("attendance")
    private List<AttendanceRecord> attendance;

    public boolean isSuccess() { return success; }
    public List<AttendanceRecord> getAttendance() { return attendance; }

    public static class AttendanceRecord {
        @SerializedName("student_id")
        private int studentId;

        @SerializedName("status")
        private String status;

        public int getStudentId() { return studentId; }
        public String getStatus() { return status; }
    }
}