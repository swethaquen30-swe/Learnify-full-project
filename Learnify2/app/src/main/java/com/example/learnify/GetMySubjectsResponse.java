package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetMySubjectsResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("subjects")
    private List<SubjectItem> subjects;

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public List<SubjectItem> getSubjects() { return subjects; }
}