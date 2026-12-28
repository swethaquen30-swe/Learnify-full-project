package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class SendMessageRequest {
    @SerializedName("sender_id")
    private int senderId;

    @SerializedName("sender_role")
    private String senderRole;

    @SerializedName("message")
    private String message;

    @SerializedName("recipient_role")
    private String recipientRole;

    @SerializedName("recipient_id")
    private Integer recipientId;

    public SendMessageRequest(int senderId, String senderRole, String message) {
        this(senderId, senderRole, message, null, null);
    }

    public SendMessageRequest(int senderId, String senderRole, String message, String recipientRole, Integer recipientId) {
        this.senderId = senderId;
        this.senderRole = senderRole;
        this.message = message;
        this.recipientRole = recipientRole;
        this.recipientId = recipientId;
    }

    public int getSenderId() { return senderId; }
    public String getSenderRole() { return senderRole; }
    public String getMessage() { return message; }
    public String getRecipientRole() { return recipientRole; }
    public Integer getRecipientId() { return recipientId; }
}