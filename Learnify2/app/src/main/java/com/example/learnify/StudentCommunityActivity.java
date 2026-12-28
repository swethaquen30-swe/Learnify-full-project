package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class StudentCommunityActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Forward to CommunityChatActivity so the chat UI and logic are initialized consistently
        // regardless of where the user navigates from (dashboard/profile/etc.).
        startActivity(new Intent(this, CommunityChatActivity.class));
        finish();
    }
}
