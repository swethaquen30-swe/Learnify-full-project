package com.example.learnify;

import java.util.List;

public class GetQuizSubjectsResponse {
    private boolean success;
    private List<String> subjects;

    public boolean isSuccess() { return success; }
    public List<String> getSubjects() { return subjects; }
}