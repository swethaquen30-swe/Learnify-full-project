package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class SubmitAttendanceRequest {
    @SerializedName("staff_id")
    private int staffId;

    @SerializedName("class_name")
    private String className;

    @SerializedName("attendance_date")
    private String attendanceDate;

    @SerializedName("attendance")
    private List<AttendanceItem> attendance;

    public SubmitAttendanceRequest(int staffId, String className, String attendanceDate, List<AttendanceItem> attendance) {
        this.staffId = staffId;
        this.className = className;
        this.attendanceDate = attendanceDate;
        this.attendance = attendance;
    }

    public static class AttendanceItem {
        @SerializedName("student_id")
        private int studentId;

        @SerializedName("status")
        private String status;

        public AttendanceItem(int studentId, String status) {
            this.studentId = studentId;
            this.status = status;
        }

        public int getStudentId() { return studentId; }
        public String getStatus() { return status; }
    }
}