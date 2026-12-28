package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class AddFeeRequest {
    @SerializedName("student_name")
    private String studentName;

    @SerializedName("total_amount")
    private double totalAmount;

    @SerializedName("pending_amount")
    private double pendingAmount;

    public String getStudentName() { return studentName; }
    public double getTotalAmount() { return totalAmount; }
    public double getPendingAmount() { return pendingAmount; }

    public void setStudentName(String studentName) { this.studentName = studentName; }
    public void setTotalAmount(double totalAmount) { this.totalAmount = totalAmount; }
    public void setPendingAmount(double pendingAmount) { this.pendingAmount = pendingAmount; }
}