package com.example.learnify;

public class Score {
    private String topic;
    private String score;
    private String date;

    public Score(String topic, String score, String date) {
        this.topic = topic;
        this.score = score;
        this.date = date;
    }

    public String getTopic() {
        return topic;
    }

    public String getScore() {
        return score;
    }

    public String getDate() {
        return date;
    }
}
