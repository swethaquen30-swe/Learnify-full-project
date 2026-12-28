package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetStudentNotificationsResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("notifications")
    private List<StudentNotification> notifications;

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public List<StudentNotification> getNotifications() { return notifications; }
    public void setNotifications(List<StudentNotification> notifications) { this.notifications = notifications; }
}