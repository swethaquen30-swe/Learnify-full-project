package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class GetStaffProfileResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("staff")
    private User staff;

    public boolean isSuccess() { return success; }
    public User getStaff() { return staff; }
}