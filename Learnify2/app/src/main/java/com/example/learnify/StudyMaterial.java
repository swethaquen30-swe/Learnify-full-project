package com.example.learnify;

public class StudyMaterial {
    private int id;
    private String title;
    private String subject;
    private String type;
    private String downloadUrl;

    public StudyMaterial() {
        // Default constructor
    }

    public StudyMaterial(int id, String title, String subject, String type, String downloadUrl) {
        this.id = id;
        this.title = title;
        this.subject = subject;
        this.type = type;
        this.downloadUrl = downloadUrl;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() {
        return title;
    }

    public String getSubject() {
        return subject;
    }

    public String getType() {
        return type;
    }

    public String getDownloadUrl() {
        return downloadUrl;
    }
}
