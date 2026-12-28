package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class Event {
    @SerializedName("id")
    private int id;

    @SerializedName("title")
    private String title;

    @SerializedName("description")
    private String description;

    // server sends event_date
    @SerializedName("event_date")
    private String eventDate;

    @SerializedName("type")
    private String type; // "Holiday" or "Event"

    @SerializedName("created_by")
    private int createdBy;

    public Event() {}

    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getEventDate() { return eventDate; }
    public void setEventDate(String eventDate) { this.eventDate = eventDate; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public int getCreatedBy() { return createdBy; }
    public void setCreatedBy(int createdBy) { this.createdBy = createdBy; }
}
