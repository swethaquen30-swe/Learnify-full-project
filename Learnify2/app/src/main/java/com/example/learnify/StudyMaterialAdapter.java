package com.example.learnify;

import android.app.Activity;
import android.app.DownloadManager;
import android.app.ProgressDialog;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Environment;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

public class StudyMaterialAdapter extends RecyclerView.Adapter<StudyMaterialAdapter.ViewHolder> {

    private final List<StudyMaterial> materialList;
    private List<StudyMaterial> materialListFull; // A copy for filtering
    private final Context context;

    public StudyMaterialAdapter(Context context, List<StudyMaterial> materialList) {
        this.context = context;
        this.materialList = materialList;
        this.materialListFull = new ArrayList<>(materialList);
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_study_material, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        StudyMaterial material = materialList.get(position);

        holder.title.setText(material.getTitle());
        // Use getSubject() as it is available in the StudyMaterial class
        holder.fileInfo.setText(material.getSubject()); 
        // Use a default placeholder icon that exists in the project
        holder.icon.setImageResource(R.drawable.ic_book_placeholder); 

        holder.viewButton.setOnClickListener(v -> {
            String url = material.getDownloadUrl();
            if (url == null || url.trim().isEmpty()) {
                Toast.makeText(context, "Download URL missing", Toast.LENGTH_SHORT).show();
                return;
            }

            // Try to enqueue download via system DownloadManager. If permission or error occurs, fall back to browser.
            try {
                Uri uri = Uri.parse(url);
                Activity act = null;
                if (context instanceof Activity) act = (Activity) context;

                // Show transient progress only if an Activity context is available
                final ProgressDialog[] progressHolder = new ProgressDialog[1];
                if (act != null) {
                    ProgressDialog p = new ProgressDialog(act);
                    p.setMessage("Starting download...");
                    p.setCancelable(true);
                    p.show();
                    progressHolder[0] = p;
                }

                DownloadManager dm = (DownloadManager) context.getSystemService(Context.DOWNLOAD_SERVICE);
                DownloadManager.Request request = new DownloadManager.Request(uri);
                request.setTitle(material.getTitle());
                request.setDescription(material.getSubject());
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setAllowedOverRoaming(false);
                request.setAllowedOverMetered(true);

                String filename = uri.getLastPathSegment();
                if (filename == null || filename.trim().isEmpty()) filename = material.getTitle().replaceAll("[^a-zA-Z0-9._-]", "_") + ".pdf";
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, filename);

                long downloadId = dm.enqueue(request);
                if (progressHolder[0] != null) {
                    try { progressHolder[0].dismiss(); } catch (Exception ignored) {}
                }
                Toast.makeText(context, "Download started: " + filename, Toast.LENGTH_SHORT).show();
            } catch (SecurityException se) {
                // Fall back to opening in browser
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(material.getDownloadUrl()));
                    i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    context.startActivity(i);
                } catch (Exception ex) {
                    Log.e("StudyMaterialAdapter", "Failed to open browser for download", ex);
                    Toast.makeText(context, "Failed to start download: " + ex.getMessage(), Toast.LENGTH_LONG).show();
                }
            } catch (Exception e) {
                Log.e("StudyMaterialAdapter", "Download failed", e);
                Toast.makeText(context, "Failed to start download: " + e.getMessage(), Toast.LENGTH_LONG).show();
            }
        });

        holder.deleteButton.setOnClickListener(v -> {
            new android.app.AlertDialog.Builder(context)
                    .setTitle("Delete material")
                    .setMessage("Are you sure you want to delete '" + material.getTitle() + "'?")
                    .setPositiveButton("Delete", (dialog, which) -> {
                        // only show progress if activity context available
                        final ProgressDialog progress;
                        if (context instanceof Activity) {
                            progress = new ProgressDialog((Activity) context);
                            progress.setMessage("Deleting...");
                            progress.setCancelable(false);
                            progress.show();
                        } else {
                            progress = null;
                        }

                        ApiService api = ApiClient.getClient().create(ApiService.class);
                        api.deleteStudyMaterial(material.getId()).enqueue(new retrofit2.Callback<GenericResponse>() {
                            @Override
                            public void onResponse(retrofit2.Call<GenericResponse> call, retrofit2.Response<GenericResponse> response) {
                                try {
                                    if (progress != null && progress.isShowing()) progress.dismiss();
                                } catch (Exception ignored) {}

                                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                                    // remove from list
                                    materialList.remove(position);
                                    notifyItemRemoved(position);
                                    notifyItemRangeChanged(position, materialList.size());
                                    Toast.makeText(context, "Deleted", Toast.LENGTH_SHORT).show();
                                } else {
                                    Toast.makeText(context, "Failed to delete: " + (response.body() != null ? response.body().getMessage() : ""), Toast.LENGTH_LONG).show();
                                }
                            }

                            @Override
                            public void onFailure(retrofit2.Call<GenericResponse> call, Throwable t) {
                                try {
                                    if (progress != null && progress.isShowing()) progress.dismiss();
                                } catch (Exception ignored) {}
                                Toast.makeText(context, "Network error: " + t.getMessage(), Toast.LENGTH_LONG).show();
                            }
                        });
                    })
                    .setNegativeButton("Cancel", null)
                    .show();
        });
    }

    @Override
    public int getItemCount() {
        return materialList.size();
    }

    // Simple filter method
    public void filter(String subject, String type) {
        materialList.clear();
        for (StudyMaterial item : materialListFull) {
            // Use getSubject() for filtering as well
            boolean subjectMatch = "All".equals(subject) || item.getSubject().contains(subject);
            boolean typeMatch = "All Types".equals(type) || item.getType().equalsIgnoreCase(type);
            if (subjectMatch && typeMatch) {
                materialList.add(item);
            }
        }
        notifyDataSetChanged();
    }

    public void setData(List<StudyMaterial> data) {
        this.materialList.clear();
        this.materialList.addAll(data);
        this.materialListFull = new ArrayList<>(data);
        notifyDataSetChanged();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView icon;
        TextView title, fileInfo;
        ImageView viewButton, deleteButton;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            icon = itemView.findViewById(R.id.icon_file_type);
            title = itemView.findViewById(R.id.text_file_name);
            fileInfo = itemView.findViewById(R.id.text_file_info);
            viewButton = itemView.findViewById(R.id.button_view);
            deleteButton = itemView.findViewById(R.id.button_delete);
        }
    }
}
