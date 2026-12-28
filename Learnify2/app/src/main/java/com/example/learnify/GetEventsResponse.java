package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetEventsResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("events")
    private List<Event> events;

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public List<Event> getEvents() { return events; }
    public void setEvents(List<Event> events) { this.events = events; }
}
