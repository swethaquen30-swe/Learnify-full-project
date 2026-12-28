package com.example.learnify;

import android.os.Build;
import android.util.Log;

import com.example.learnify.BuildConfig;

import okhttp3.OkHttpClient;
import okhttp3.logging.HttpLoggingInterceptor;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

import java.util.concurrent.TimeUnit;


public class ApiClient {

    // 10.0.2.2 reaches the PC host from an Android emulator.
    // 172.20.10.3 is the current PC LAN address for a physical phone.
    private static String BASE_URL = "https://superbrave-claviculate-shantell.ngrok-free.dev/Learnify/";
    private static Retrofit retrofit = null;

    static {
        Log.d("API_BASE_URL", BASE_URL);
    }

    public static synchronized Retrofit getClient() {
        if (retrofit == null) {
            createRetrofit();
        }
        return retrofit;
    }

    private static void createRetrofit() {

        HttpLoggingInterceptor logging = new HttpLoggingInterceptor();
        logging.setLevel(BuildConfig.DEBUG
                ? HttpLoggingInterceptor.Level.BODY
                : HttpLoggingInterceptor.Level.NONE);

        OkHttpClient client = new OkHttpClient.Builder()
                .addInterceptor(logging)
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .retryOnConnectionFailure(true)
                .build();

        retrofit = new Retrofit.Builder()
                .baseUrl(BASE_URL)
                .addConverterFactory(GsonConverterFactory.create())
                .client(client)
                .build();
    }

    public static String getBaseUrl() {
        return BASE_URL;
    }

    public static synchronized void setBaseUrl(String baseUrl) {
        if (baseUrl == null) return;

        baseUrl = baseUrl.trim();
        if (baseUrl.isEmpty()) return;

        if (!baseUrl.startsWith("http://") && !baseUrl.startsWith("https://")) {
            baseUrl = "http://" + baseUrl;
        }
        if (!baseUrl.endsWith("/")) baseUrl += "/";

        if (!baseUrl.equals(BASE_URL)) {
            BASE_URL = baseUrl;
            retrofit = null;
            Log.d("API_BASE_URL", "Updated to: " + BASE_URL);
        }
    }

    private static boolean isRunningOnEmulator() {
        return Build.FINGERPRINT.startsWith("generic")
                || Build.FINGERPRINT.startsWith("unknown")
                || Build.MODEL.contains("google_sdk")
                || Build.MODEL.contains("Emulator")
                || Build.MODEL.contains("Android SDK built for x86")
                || Build.MANUFACTURER.contains("Genymotion")
                || (Build.BRAND.startsWith("generic") && Build.DEVICE.startsWith("generic"));
    }
}
