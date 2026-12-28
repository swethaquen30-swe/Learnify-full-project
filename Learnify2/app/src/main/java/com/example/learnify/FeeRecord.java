package com.example.learnify;

// Recreating the data model for a single fee record
public class FeeRecord {
    private String studentName;
    private double feeAmount;
    private double paidAmount;
    private double pendingAmount;
    private String status;

    public FeeRecord(String studentName, double feeAmount, double paidAmount) {
        this.studentName = studentName;
        this.feeAmount = feeAmount;
        this.paidAmount = paidAmount;
        this.pendingAmount = feeAmount - paidAmount;
        this.status = (this.pendingAmount <= 0) ? "Paid" : "Pending";
    }

    // Getters
    public String getStudentName() { return studentName; }
    public double getFeeAmount() { return feeAmount; }
    public double getPaidAmount() { return paidAmount; }
    public double getPendingAmount() { return pendingAmount; }
    public String getStatus() { return status; }
}
