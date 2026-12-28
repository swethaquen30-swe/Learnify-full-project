package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class GetMyClassResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    // 'class' is used in JSON, map to classInfo
    @SerializedName("class")
    private ClassInfo classInfo;

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public ClassInfo getClassInfo() { return classInfo; }
}