package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetStudyMaterialsResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("materials")
    private List<Material> materials;

    public boolean isSuccess() { return success; }
    public List<Material> getMaterials() { return materials; }

    public static class Material {
        @SerializedName("id")
        private int id;

        @SerializedName("title")
        private String title;

        @SerializedName("subject")
        private String subject;

        @SerializedName("type")
        private String type;

        @SerializedName("downloadUrl")
        private String downloadUrl;

        public int getId() { return id; }
        public String getTitle() { return title; }
        public String getSubject() { return subject; }
        public String getType() { return type; }
        public String getDownloadUrl() { return downloadUrl; }
    }
}