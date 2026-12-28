package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetFeesResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("fees")
    private List<Fee> fees;

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public List<Fee> getFees() { return fees; }
    public void setFees(List<Fee> fees) { this.fees = fees; }
}