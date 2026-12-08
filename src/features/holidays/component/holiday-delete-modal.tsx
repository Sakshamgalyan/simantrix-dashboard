"use client";

import React from "react";
import { Modal, Typography, useToast } from "@galyan/ui";
import { Trash2 } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useHolidays } from "@/features/holidays/context";
import { setDeleteTargetAction } from "@/features/holidays/context/action";
import { useDeleteOrgHolidayMutation } from "@/features/holidays/context/api";

export const HolidayDeleteModal: React.FC = () => {
  const { state, dispatch } = useHolidays();
  const { toast } = useToast();
  const [deleteHoliday, { isLoading }] = useDeleteOrgHolidayMutation();

  const target = state.deleteTarget;
  if (!target) return null;

  const handleConfirm = async () => {
    try {
      await deleteHoliday(target.id).unwrap();
      toast.success(`Removed "${target.name}" from holiday calendar.`);
      dispatch(setDeleteTargetAction(null));
    } catch (err) {
      toast.error(queryErrorMessage(err, "Failed to remove holiday."));
    }
  };

  return (
    <Modal
      isOpen={Boolean(target)}
      onClose={() => dispatch(setDeleteTargetAction(null))}
      onCancel={() => dispatch(setDeleteTargetAction(null))}
      onConfirm={handleConfirm}
      isConfirmLoading={isLoading}
      confirmText="Delete Holiday"
      cancelText="Keep Holiday"
      size="sm"
      icon={<Trash2 className="size-4 text-rose-500" />}
      title="Remove Organization Holiday"
      subtitle="Attendance rules for this date will immediately sync back with your active working days schedule."
    >
      <Typography
        variant="p"
        className="text-sm text-[var(--gy-text-secondary)]"
      >
        Are you sure you want to remove{" "}
        <strong className="text-[var(--gy-text)]">{target.name}</strong> (
        {String(target.date).slice(0, 10)})?
      </Typography>
    </Modal>
  );
};
