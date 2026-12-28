package com.example.learnify;

import java.util.List;
import java.util.Map;

public class SubmitQuizResponse {
    private boolean success;
    private int score;
    private int total;
    private float percentage;
    private int attempt_id;
    private List<Map<String, Object>> results;

    public boolean isSuccess() { return success; }
    public int getScore() { return score; }
    public int getTotal() { return total; }
    public float getPercentage() { return percentage; }
    public int getAttempt_id() { return attempt_id; }
    public List<Map<String, Object>> getResults() { return results; }
}
