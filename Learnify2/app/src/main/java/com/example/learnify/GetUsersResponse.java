package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetUsersResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("users")
    private List<User> users;

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public List<User> getUsers() { return users; }
    public void setUsers(List<User> users) { this.users = users; }
}