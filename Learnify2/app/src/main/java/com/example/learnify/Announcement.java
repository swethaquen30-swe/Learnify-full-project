package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class Announcement {
    @SerializedName("id")
    private int id;

    @SerializedName("title")
    private String title;

    @SerializedName("message")
    private String message;

    @SerializedName("send_to")
    private String sendTo;

    @SerializedName("created_at")
    private String createdAt;

    @SerializedName("scheduled_at")
    private String scheduledAt;

    public Announcement() {}

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getSendTo() { return sendTo; }
    public void setSendTo(String sendTo) { this.sendTo = sendTo; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(String scheduledAt) { this.scheduledAt = scheduledAt; }

    // Backwards-compatible methods used by adapter
    public String getAudienceTag() { return sendTo != null ? sendTo : ""; }
    public String getDate() { return createdAt != null ? createdAt : (scheduledAt != null ? scheduledAt : ""); }
}
