package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class GetCountResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("count")
    private int count;

    public boolean isSuccess() { return success; }
    public int getCount() { return count; }
}