package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class AddAnnouncementRequest {
    @SerializedName("title")
    private String title;

    @SerializedName("message")
    private String message;

    @SerializedName("send_to")
    private String sendTo;

    @SerializedName("is_scheduled")
    private int isScheduled;

    @SerializedName("scheduled_at")
    private String scheduledAt; // nullable

    @SerializedName("created_by")
    private int createdBy;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getSendTo() { return sendTo; }
    public void setSendTo(String sendTo) { this.sendTo = sendTo; }

    public int getIsScheduled() { return isScheduled; }
    public void setIsScheduled(int isScheduled) { this.isScheduled = isScheduled; }

    public String getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(String scheduledAt) { this.scheduledAt = scheduledAt; }

    public int getCreatedBy() { return createdBy; }
    public void setCreatedBy(int createdBy) { this.createdBy = createdBy; }
}