package com.example.learnify;

import java.util.List;

public class StartQuizResponse {
    private boolean success;
    private String quiz_id;
    private List<QuestionDto> questions;
    private String message; // server error message when success = false

    public boolean isSuccess() { return success; }
    public String getQuiz_id() { return quiz_id; }
    public List<QuestionDto> getQuestions() { return questions; }
    public String getMessage() { return message; }
}
