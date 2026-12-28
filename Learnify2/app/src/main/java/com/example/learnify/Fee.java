package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class Fee {
    private int id;

    @SerializedName("student_name")
    private String studentName;

    @SerializedName("total_amount")
    private double totalAmount;

    @SerializedName("pending_amount")
    private double pendingAmount;

    private String status;

    @SerializedName("created_at")
    private String createdAt;

    public int getId() { return id; }
    public String getStudentName() { return studentName; }
    public double getTotalAmount() { return totalAmount; }
    public double getPendingAmount() { return pendingAmount; }
    public String getStatus() { return status; }
    public String getCreatedAt() { return createdAt; }

    public void setId(int id) { this.id = id; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public void setTotalAmount(double totalAmount) { this.totalAmount = totalAmount; }
    public void setPendingAmount(double pendingAmount) { this.pendingAmount = pendingAmount; }
    public void setStatus(String status) { this.status = status; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}