package com.example.learnify;

public class FeeItem {
    private String studentName;
    private String grade;
    private String totalFees;
    private String paidAmount;
    private String pendingAmount;
    private String lastPaymentDate;
    private String status; // "Paid", "Pending", or "Overdue"

    public FeeItem(String studentName, String grade, String totalFees, String paidAmount, String pendingAmount, String lastPaymentDate, String status) {
        this.studentName = studentName;
        this.grade = grade;
        this.totalFees = totalFees;
        this.paidAmount = paidAmount;
        this.pendingAmount = pendingAmount;
        this.lastPaymentDate = lastPaymentDate;
        this.status = status;
    }

    // Getters
    public String getStudentName() { return studentName; }
    public String getGrade() { return grade; }
    public String getTotalFees() { return totalFees; }
    public String getPaidAmount() { return paidAmount; }
    public String getPendingAmount() { return pendingAmount; }
    public String getLastPaymentDate() { return lastPaymentDate; }
    public String getStatus() { return status; }
}
