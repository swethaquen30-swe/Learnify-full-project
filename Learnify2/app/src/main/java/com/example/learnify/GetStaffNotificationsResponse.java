package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetStaffNotificationsResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("notifications")
    private List<NotificationJson> notifications;

    public boolean isSuccess() { return success; }
    public List<NotificationJson> getNotifications() { return notifications; }

    public static class NotificationJson {
        @SerializedName("id")
        private int id;

        @SerializedName("title")
        private String title;

        @SerializedName("message")
        private String message;

        @SerializedName("created_at")
        private String createdAt;

        public int getId() { return id; }
        public String getTitle() { return title; }
        public String getMessage() { return message; }
        public String getCreatedAt() { return createdAt; }
    }
}