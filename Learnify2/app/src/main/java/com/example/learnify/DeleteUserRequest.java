package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class DeleteUserRequest {
    @SerializedName("id")
    private int id;

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
}