package com.example.learnify;

public class StartQuizRequest {
    private String subject;
    private String difficulty;

    public StartQuizRequest(String subject, String difficulty) {
        this.subject = subject;
        this.difficulty = difficulty;
    }

    public String getSubject() { return subject; }
    public String getDifficulty() { return difficulty; }
}
