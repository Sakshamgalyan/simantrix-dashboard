"use client";

import React from "react";
import { Banner, Input, Modal, useToast } from "@galyan/ui";
import { UserPlus } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { usePeopleAdmin } from "@/features/people/context";
import {
  closeModalAction,
  patchCandidateFormAction,
  setFormErrorAction,
} from "@/features/people/context/action";
import { useCreateHrmsCandidateMutation } from "@/features/people/context/api";

export const SourceCandidateModal: React.FC = () => {
  const { state, dispatch } = usePeopleAdmin();
  const { toast } = useToast();
  const [createCandidate, { isLoading }] = useCreateHrmsCandidateMutation();

  const isOpen = state.activeModal === "candidate";
  if (!isOpen) return null;

  const form = state.candidateForm;

  const handleConfirm = async () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      dispatch(
        setFormErrorAction("First name, last name, and email are required."),
      );
      return;
    }

    const skills = form.skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      dispatch(setFormErrorAction(null));
      await createCandidate({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        currentTitle: form.currentTitle.trim() || undefined,
        currentCompany: form.currentCompany.trim() || undefined,
        experienceYears: Number(form.experienceYears) || 0,
        skills,
      }).unwrap();
      toast.success("Candidate added to ATS pipeline.");
      dispatch(closeModalAction());
    } catch (err) {
      dispatch(
        setFormErrorAction(
          queryErrorMessage(err, "Failed to source candidate."),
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
      confirmText="Add Candidate"
      cancelText="Cancel"
      size="md"
      icon={<UserPlus className="size-4" />}
      title="Source Candidate"
      subtitle="Register an applicant into your organization's talent pipeline."
    >
      <div className="space-y-3.5">
        {state.formError && (
          <Banner
            variant="danger"
            title="Error"
            description={state.formError}
          />
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="First Name"
            required
            value={form.firstName}
            onChange={(e) =>
              dispatch(patchCandidateFormAction({ firstName: e.target.value }))
            }
          />
          <Input
            label="Last Name"
            required
            value={form.lastName}
            onChange={(e) =>
              dispatch(patchCandidateFormAction({ lastName: e.target.value }))
            }
          />
        </div>
        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) =>
            dispatch(patchCandidateFormAction({ email: e.target.value }))
          }
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Current Title"
            value={form.currentTitle}
            onChange={(e) =>
              dispatch(
                patchCandidateFormAction({ currentTitle: e.target.value }),
              )
            }
            placeholder="Senior Frontend Engineer"
          />
          <Input
            label="Current Company"
            value={form.currentCompany}
            onChange={(e) =>
              dispatch(
                patchCandidateFormAction({ currentCompany: e.target.value }),
              )
            }
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Experience (Years)"
            type="number"
            value={form.experienceYears}
            onChange={(e) =>
              dispatch(
                patchCandidateFormAction({ experienceYears: e.target.value }),
              )
            }
          />
          <Input
            label="Skills (comma separated)"
            value={form.skillsText}
            onChange={(e) =>
              dispatch(patchCandidateFormAction({ skillsText: e.target.value }))
            }
            placeholder="TypeScript, Next.js, Three.js"
          />
        </div>
      </div>
    </Modal>
  );
};
