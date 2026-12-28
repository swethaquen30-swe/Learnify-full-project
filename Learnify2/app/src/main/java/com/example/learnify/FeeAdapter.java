package com.example.learnify;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

public class FeeAdapter extends RecyclerView.Adapter<FeeAdapter.FeeViewHolder> {

    private List<FeeItem> feeList;
    private Context context;

    public FeeAdapter(Context context, List<FeeItem> feeList) {
        this.context = context;
        this.feeList = feeList;
    }

    @NonNull
    @Override
    public FeeViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_fee, parent, false);
        return new FeeViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull FeeViewHolder holder, int position) {
        FeeItem feeItem = feeList.get(position);
        holder.txtName.setText(feeItem.getStudentName());
        holder.txtGrade.setText(feeItem.getGrade());
        holder.txtTotalFees.setText("₹" + feeItem.getTotalFees());
        holder.txtPaid.setText("₹" + feeItem.getPaidAmount());
        holder.txtPending.setText("₹" + feeItem.getPendingAmount());
        holder.lblLastPayment.setText("Last Payment: " + feeItem.getLastPaymentDate());
        holder.chipStatus.setText(feeItem.getStatus());

        switch (feeItem.getStatus()) {
            case "Paid":
                holder.chipStatus.setBackgroundResource(R.drawable.bg_fee_paid_pill);
                holder.chipStatus.setTextColor(ContextCompat.getColor(context, R.color.fee_paid_text));
                break;
            case "Pending":
                holder.chipStatus.setBackgroundResource(R.drawable.bg_fee_pending_pill);
                holder.chipStatus.setTextColor(ContextCompat.getColor(context, R.color.fee_pending_text));
                break;
            case "Overdue":
                holder.chipStatus.setBackgroundResource(R.drawable.bg_fee_overdue_pill);
                holder.chipStatus.setTextColor(ContextCompat.getColor(context, R.color.fee_overdue_text));
                break;
        }
    }

    @Override
    public int getItemCount() {
        return feeList.size();
    }

    public static class FeeViewHolder extends RecyclerView.ViewHolder {
        TextView txtName, txtGrade, txtTotalFees, txtPaid, txtPending, lblLastPayment, chipStatus;

        public FeeViewHolder(@NonNull View itemView) {
            super(itemView);
            txtName = itemView.findViewById(R.id.txtName);
            txtGrade = itemView.findViewById(R.id.txtGrade);
            txtTotalFees = itemView.findViewById(R.id.txtTotalFees);
            txtPaid = itemView.findViewById(R.id.txtPaid);
            txtPending = itemView.findViewById(R.id.txtPending);
            lblLastPayment = itemView.findViewById(R.id.lblLastPayment);
            chipStatus = itemView.findViewById(R.id.chipStatus);
        }
    }
}
