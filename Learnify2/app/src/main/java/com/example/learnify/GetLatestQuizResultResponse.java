package com.example.learnify;

import java.util.List;
import java.util.Map;

public class GetLatestQuizResultResponse {
    private boolean success;
    private Map<String, Object> attempt;
    private List<Map<String, Object>> answers;

    public boolean isSuccess() { return success; }
    public Map<String, Object> getAttempt() { return attempt; }
    public List<Map<String, Object>> getAnswers() { return answers; }
}
