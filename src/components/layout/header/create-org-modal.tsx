"use client";

import React, { useReducer } from "react";
import { Banner, Button, Dropdown, Input, Modal, useToast } from "@galyan/ui";
import { Building2 } from "lucide-react";
import { useAuth } from "@/features/auth";

export interface CreateOrgModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormState {
  name: string;
  legalName: string;
  industry: string;
  companySize: string;
  country: string;
  businessEmail: string;
  submitting: boolean;
  error: string | null;
}

type FormAction =
  | {
      type: "FIELD";
      field: keyof Omit<FormState, "submitting" | "error">;
      value: string;
    }
  | { type: "SUBMITTING"; value: boolean }
  | { type: "ERROR"; value: string | null }
  | { type: "RESET" };

const INITIAL_STATE: FormState = {
  name: "",
  legalName: "",
  industry: "Software & Technology",
  companySize: "1-10",
  country: "India",
  businessEmail: "",
  submitting: false,
  error: null,
};

const reducer = (state: FormState, action: FormAction): FormState => {
  switch (action.type) {
    case "FIELD":
      return { ...state, [action.field]: action.value };
    case "SUBMITTING":
      return { ...state, submitting: action.value };
    case "ERROR":
      return { ...state, error: action.value };
    case "RESET":
      return INITIAL_STATE;
    default:
      return state;
  }
};

const INDUSTRY_OPTIONS = [
  { value: "Software & Technology", label: "Software & Technology" },
  { value: "Financial Services", label: "Financial Services" },
  { value: "Healthcare", label: "Healthcare" },
  { value: "Education", label: "Education" },
  { value: "Retail & E-Commerce", label: "Retail & E-Commerce" },
  { value: "Consulting & Agency", label: "Consulting & Agency" },
];

const SIZE_OPTIONS = [
  { value: "1-10", label: "1-10 members" },
  { value: "11-50", label: "11-50 members" },
  { value: "51-200", label: "51-200 members" },
  { value: "201-500", label: "201-500 members" },
  { value: "500+", label: "500+ members" },
];

export const CreateOrgModal: React.FC<CreateOrgModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { createOrganization } = useAuth();
  const { toast } = useToast();
  const [form, dispatch] = useReducer(reducer, INITIAL_STATE);

  const handleClose = () => {
    if (form.submitting) return;
    dispatch({ type: "RESET" });
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      dispatch({ type: "ERROR", value: "Organization name is required." });
      return;
    }

    dispatch({ type: "SUBMITTING", value: true });
    dispatch({ type: "ERROR", value: null });
    const res = await createOrganization({
      name: form.name.trim(),
      legalName: form.legalName.trim() || undefined,
      industry: form.industry,
      companySize: form.companySize,
      country: form.country.trim() || undefined,
      businessEmail: form.businessEmail.trim() || undefined,
    });
    dispatch({ type: "SUBMITTING", value: false });

    if (res.success) {
      toast.success(`Organization "${form.name.trim()}" created & activated.`);
      dispatch({ type: "RESET" });
      onClose();
    } else {
      dispatch({
        type: "ERROR",
        value: res.error ?? "Failed to create organization.",
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="md"
      icon={<Building2 className="size-4" />}
      title="Create New Organization"
      subtitle="Provisions an isolated tenant, 3D office workspace, custom roles, and HRMS defaults with you as Owner."
      footer={
        <div className="flex w-full justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleClose}
            disabled={form.submitting}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            form="create-self-org-form"
            isLoading={form.submitting}
            loadingText="Creating workspace..."
          >
            Create Organization
          </Button>
        </div>
      }
    >
      <form
        id="create-self-org-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {form.error && (
          <Banner
            variant="danger"
            size="sm"
            title="Could not create organization"
            description={form.error}
          />
        )}
        <Input
          label="Organization name"
          size="sm"
          required
          value={form.name}
          onChange={(e) =>
            dispatch({ type: "FIELD", field: "name", value: e.target.value })
          }
          placeholder="e.g. Nova Labs"
          fullWidth
        />
        <Input
          label="Legal entity name (optional)"
          size="sm"
          value={form.legalName}
          onChange={(e) =>
            dispatch({
              type: "FIELD",
              field: "legalName",
              value: e.target.value,
            })
          }
          placeholder="e.g. Nova Labs Private Limited"
          fullWidth
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Dropdown
            label="Industry"
            size="sm"
            options={INDUSTRY_OPTIONS}
            value={form.industry}
            onChange={(val) =>
              dispatch({ type: "FIELD", field: "industry", value: String(val) })
            }
          />
          <Dropdown
            label="Company size"
            size="sm"
            options={SIZE_OPTIONS}
            value={form.companySize}
            onChange={(val) =>
              dispatch({
                type: "FIELD",
                field: "companySize",
                value: String(val),
              })
            }
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Country"
            size="sm"
            value={form.country}
            onChange={(e) =>
              dispatch({
                type: "FIELD",
                field: "country",
                value: e.target.value,
              })
            }
            placeholder="India"
            fullWidth
          />
          <Input
            label="Business email (optional)"
            type="email"
            size="sm"
            value={form.businessEmail}
            onChange={(e) =>
              dispatch({
                type: "FIELD",
                field: "businessEmail",
                value: e.target.value,
              })
            }
            placeholder="ops@novalabs.com"
            fullWidth
          />
        </div>
      </form>
    </Modal>
  );
};
