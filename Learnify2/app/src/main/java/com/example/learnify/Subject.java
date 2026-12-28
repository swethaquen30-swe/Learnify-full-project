
package com.example.learnify;

public class Subject {
    private String subjectName;
    private String teacherName;
    private String schedule;
    private int progress;
    private int icon;
    private int iconBg;

    public Subject(String subjectName, String teacherName, String schedule, int progress, int icon, int iconBg) {
        this.subjectName = subjectName;
        this.teacherName = teacherName;
        this.schedule = schedule;
        this.progress = progress;
        this.icon = icon;
        this.iconBg = iconBg;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public String getTeacherName() {
        return teacherName;
    }

    public String getSchedule() {
        return schedule;
    }

    public int getProgress() {
        return progress;
    }

    public int getIcon() {
        return icon;
    }

    public int getIconBg() {
        return iconBg;
    }
}
