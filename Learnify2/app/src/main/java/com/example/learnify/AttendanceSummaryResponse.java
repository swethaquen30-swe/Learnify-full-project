package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class AttendanceSummaryResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("present")
    private int present;

    @SerializedName("absent")
    private int absent;

    public boolean isSuccess() { return success; }
    public int getPresent() { return present; }
    public int getAbsent() { return absent; }
}