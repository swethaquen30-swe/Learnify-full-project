package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class User {
    private int id;

    // Common Fields
    private String role; // "Student" or "Staff"

    @SerializedName("full_name")
    private String fullName;
    private String email;
    private String phone;
    private String gender;

    @SerializedName("date_of_joining")
    private String dateOfJoining;
    private String username;
    private String password;

    // Student-Specific Fields
    @SerializedName("register_no")
    private String registerNo;

    @SerializedName("class_name")
    private String className; // "class" is a reserved keyword
    private String guardianName;

    @SerializedName("group")
    private String group; // New field for Class 11/12

    // Staff-Specific Fields
    @SerializedName("staff_id")
    private String staffId;
    private String subject;
    private String designation;

    public User(String name, String subject, String phone, String role) {
        this.fullName = name;
        this.subject = subject;
        this.phone = phone;
        this.role = role;
    }

    public User() {
        // Default constructor
    }

    // Getters
    public int getId() { return id; }
    public String getRole() { return role; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getGender() { return gender; }
    public String getDateOfJoining() { return dateOfJoining; }
    public String getUsername() { return username; }
    public String getPassword() { return password; }
    public String getRegisterNo() { return registerNo; }
    public String getClassName() { return className; }
    public String getGuardianName() { return guardianName; }
    public String getGroup() { return group; } // New getter
    public String getStaffId() { return staffId; }
    public String getSubject() { return subject; }
    public String getDesignation() { return designation; }

    // Setters
    public void setId(int id) { this.id = id; }
    public void setRole(String role) { this.role = role; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setGender(String gender) { this.gender = gender; }
    public void setDateOfJoining(String dateOfJoining) { this.dateOfJoining = dateOfJoining; }
    public void setUsername(String username) { this.username = username; }
    public void setPassword(String password) { this.password = password; }
    public void setRegisterNo(String registerNo) { this.registerNo = registerNo; }
    public void setClassName(String className) { this.className = className; }
    public void setGuardianName(String guardianName) { this.guardianName = guardianName; }
    public void setGroup(String group) { this.group = group; } // New setter
    public void setStaffId(String staffId) { this.staffId = staffId; }
    public void setSubject(String subject) { this.subject = subject; }
    public void setDesignation(String designation) { this.designation = designation; }
}
