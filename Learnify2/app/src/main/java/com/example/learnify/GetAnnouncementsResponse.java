package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetAnnouncementsResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("announcements")
    private List<Announcement> announcements;

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public List<Announcement> getAnnouncements() { return announcements; }
    public void setAnnouncements(List<Announcement> announcements) { this.announcements = announcements; }
}