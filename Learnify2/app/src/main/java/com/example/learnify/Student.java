package com.example.learnify;

public class Student {
    private int id; // DB id
    private String name;
    private String rollNo;
    private String status;

    // Keep backward compatible constructor
    public Student(String name, String rollNo, String status) {
        this.id = -1;
        this.name = name;
        this.rollNo = rollNo;
        this.status = status;
    }

    // New constructor with id
    public Student(int id, String name, String rollNo, String status) {
        this.id = id;
        this.name = name;
        this.rollNo = rollNo;
        this.status = status;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getRollNo() {
        return rollNo;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setId(int id) { this.id = id; }
}
