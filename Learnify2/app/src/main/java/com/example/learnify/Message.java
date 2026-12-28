package com.example.learnify;

public class Message {
    public static final int TYPE_AI = 0;
    public static final int TYPE_USER = 1;

    private String text;
    private String timestamp;
    private int type;

    public Message(String text, String timestamp, int type) {
        this.text = text;
        this.timestamp = timestamp;
        this.type = type;
    }

    public String getText() {
        return text;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public int getType() {
        return type;
    }
}
