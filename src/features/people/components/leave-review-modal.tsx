"use client";

import React from "react";
import { Banner, Modal, Textarea, Typography, useToast } from "@galyan/ui";
import { CalendarCheck } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { usePeopleAdmin } from "@/features/people/context";
import {
  closeModalAction,
  setFormErrorAction,
  setLeaveRemarksAction,
} from "@/features/people/context/action";
import { useReviewHrmsLeaveRequestMutation } from "@/features/people/context/api";

export const LeaveReviewModal: React.FC = () => {
  const { state, dispatch } = usePeopleAdmin();
  const { toast } = useToast();
  const [reviewLeave, { isLoading }] = useReviewHrmsLeaveRequestMutation();

  const target = state.leaveReviewTarget;
  const isOpen = state.activeModal === "leave-review" && Boolean(target);
  if (!isOpen || !target) return null;

  const isApprove = target.decision === "APPROVED";
  const empName = target.request.employee?.profile
    ? `${target.request.employee.profile.firstName} ${target.request.employee.profile.lastName}`
    : target.request.employee?.employeeCode || "Employee";

  const handleConfirm = async () => {
    try {
      dispatch(setFormErrorAction(null));
      await reviewLeave({
        id: target.request.id,
        status: target.decision,
        remarks: target.remarks,
      }).unwrap();
      toast.success(
        isApprove ? "Leave request approved" : "Leave request rejected",
      );
      dispatch(closeModalAction());
    } catch (err) {
      dispatch(
        setFormErrorAction(
          queryErrorMessage(err, "Failed to update leave request."),
        ),
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => dispatch(closeModalAction())}
      onCancel={() => dispatch(closeModalAction())}
      onConfirm={handleConfirm}
      isConfirmLoading={isLoading}
      confirmText={isApprove ? "Approve Request" : "Reject & Refund"}
      cancelText="Cancel"
      size="md"
      icon={<CalendarCheck className="size-4" />}
      title={`${isApprove ? "Approve" : "Reject"} Leave Request`}
      subtitle={`${empName} · ${target.request.totalDays} days (${target.request.leaveType?.name ?? "Leave"})`}
    >
      <div className="space-y-4">
        {state.formError && (
          <Banner
            variant="danger"
            title="Error"
            description={state.formError}
          />
        )}
        <Typography
          variant="p"
          className="text-xs text-[var(--gy-text-secondary)]"
        >
          Reason: {target.request.reason}
        </Typography>
        <Textarea
          label="Reviewer Remarks (optional)"
          placeholder={
            isApprove
              ? "Approved — enjoy your time off"
              : "Specify reason for rejecting so the team member is notified"
          }
          value={target.remarks}
          onChange={(e) => dispatch(setLeaveRemarksAction(e.target.value))}
          rows={3}
        />
      </div>
    </Modal>
  );
};
