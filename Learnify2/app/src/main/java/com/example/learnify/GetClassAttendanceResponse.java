package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetClassAttendanceResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("attendance")
    private List<AttendanceRecord> attendance;

    public boolean isSuccess() { return success; }
    public List<AttendanceRecord> getAttendance() { return attendance; }

    public static class AttendanceRecord {
        @SerializedName("student_id")
        private int studentId;

        @SerializedName("full_name")
        private String fullName;

        @SerializedName("status")
        private String status;

        @SerializedName("attendance_date")
        private String attendanceDate;

        public int getStudentId() { return studentId; }
        public String getFullName() { return fullName; }
        public String getStatus() { return status; }
        public String getAttendanceDate() { return attendanceDate; }
    }
}