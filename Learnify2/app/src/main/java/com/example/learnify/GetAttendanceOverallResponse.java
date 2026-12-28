package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class GetAttendanceOverallResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("present")
    private int present;

    @SerializedName("absent")
    private int absent;

    @SerializedName("total")
    private int total;

    @SerializedName("percent")
    private double percent;

    public boolean isSuccess() { return success; }
    public int getPresent() { return present; }
    public int getAbsent() { return absent; }
    public int getTotal() { return total; }
    public double getPercent() { return percent; }
}