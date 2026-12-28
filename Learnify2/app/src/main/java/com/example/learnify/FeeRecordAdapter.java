package com.example.learnify;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

// Recreating the Adapter for the FeeRecord RecyclerView
public class FeeRecordAdapter extends RecyclerView.Adapter<FeeRecordAdapter.FeeRecordViewHolder> {

    private Context context;
    private List<Fee> feeList;
    private List<Fee> feeListFull; // A full copy for filtering

    public FeeRecordAdapter(Context context, List<Fee> feeList) {
        this.context = context;
        this.feeList = feeList;
        this.feeListFull = new ArrayList<>(feeList);
    }

    @NonNull
    @Override
    public FeeRecordViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_fee_record, parent, false);
        return new FeeRecordViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull FeeRecordViewHolder holder, int position) {
        Fee fee = feeList.get(position);

        holder.txtStudentName.setText(fee.getStudentName());
        holder.txtFeeAmount.setText("₹" + String.format("%.2f", fee.getTotalAmount()));
        // Backend only stores total and pending; compute paid amount
        double paid = fee.getTotalAmount() - fee.getPendingAmount();
        holder.txtPaidAmount.setText("₹" + String.format("%.2f", paid));
        holder.txtPendingAmount.setText("₹" + String.format("%.2f", fee.getPendingAmount()));

        String status = fee.getStatus() != null ? fee.getStatus() : (fee.getPendingAmount() == 0 ? "Paid" : "Pending");
        holder.txtStatus.setText(status);

        if ("Paid".equalsIgnoreCase(status)) {
            holder.txtStatus.setBackgroundResource(R.drawable.bg_status_paid);
        } else {
            holder.txtStatus.setBackgroundResource(R.drawable.bg_status_pending);
        }
    }

    @Override
    public int getItemCount() {
        return feeList.size();
    }

    public void filter(String status) {
        feeList.clear();
        if ("All".equalsIgnoreCase(status)) {
            feeList.addAll(feeListFull);
        } else {
            for (Fee record : feeListFull) {
                if (record.getStatus() != null && record.getStatus().equalsIgnoreCase(status)) {
                    feeList.add(record);
                }
            }
        }
        notifyDataSetChanged();
    }

    public void addFeeRecord(Fee fee) {
        feeListFull.add(0, fee); // Add to top
        filter("All"); // Refresh list
    }

    /**
     * Replace the current fee list with new data from server and refresh UI
     */
    public void setFees(java.util.List<Fee> fees) {
        feeListFull.clear();
        if (fees != null) feeListFull.addAll(fees);
        filter("All");
    }

    public static class FeeRecordViewHolder extends RecyclerView.ViewHolder {
        TextView txtStudentName, txtFeeAmount, txtPaidAmount, txtPendingAmount, txtStatus;

        public FeeRecordViewHolder(@NonNull View itemView) {
            super(itemView);
            txtStudentName = itemView.findViewById(R.id.txtStudentName);
            txtFeeAmount = itemView.findViewById(R.id.txtFeeAmount);
            txtPaidAmount = itemView.findViewById(R.id.txtPaidAmount);
            txtPendingAmount = itemView.findViewById(R.id.txtPendingAmount);
            txtStatus = itemView.findViewById(R.id.txtStatus);
        }
    }
}
