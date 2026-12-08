"use client";

import React, { useMemo } from "react";
import { Banner, Button, Dropdown, Input, Modal, useToast } from "@galyan/ui";
import { UserPlus } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { usePeopleAdmin } from "@/features/people/context";
import {
  closeModalAction,
  patchEmployeeFormAction,
  setFormErrorAction,
} from "@/features/people/context/action";
import {
  useCreateHrmsDepartmentMutation,
  useCreateHrmsDesignationMutation,
  useCreateHrmsEmployeeMutation,
  useGetHrmsDirectoryMetaQuery,
} from "@/features/people/context/api";

const EMPLOYMENT_TYPES = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "CONTRACTOR", label: "Contractor" },
  { value: "INTERN", label: "Intern" },
];

export const CreateEmployeeModal: React.FC = () => {
  const { state, dispatch } = usePeopleAdmin();
  const { toast } = useToast();
  const { data: meta } = useGetHrmsDirectoryMetaQuery();
  const [createEmployee, { isLoading }] = useCreateHrmsEmployeeMutation();
  const [createDepartment] = useCreateHrmsDepartmentMutation();
  const [createDesignation] = useCreateHrmsDesignationMutation();

  const isOpen = state.activeModal === "employee";

  const departmentOptions = useMemo(
    () =>
      (meta?.departments ?? []).map((dept) => ({
        value: dept.id,
        label: `${dept.name} (${dept.code})`,
      })),
    [meta?.departments],
  );

  const designationOptions = useMemo(
    () =>
      (meta?.designations ?? []).map((des) => ({
        value: des.id,
        label: `${des.title} (${des.code})`,
      })),
    [meta?.designations],
  );

  const locationOptions = useMemo(
    () =>
      (meta?.locations ?? []).map((loc) => ({
        value: loc.id,
        label: `${loc.name} · ${loc.city}`,
      })),
    [meta?.locations],
  );

  const managerOptions = useMemo(
    () =>
      (meta?.managers ?? []).map((mgr) => ({
        value: mgr.id,
        label: mgr.profile
          ? `${mgr.profile.firstName} ${mgr.profile.lastName} (${mgr.employeeCode})`
          : `${mgr.employeeCode} (${mgr.workEmail})`,
      })),
    [meta?.managers],
  );

  if (!isOpen) return null;

  const form = state.employeeForm;

  const handleConfirm = async () => {
    const resolvedDept =
      form.departmentId.trim() || departmentOptions[0]?.value;
    const resolvedDes =
      form.designationId.trim() || designationOptions[0]?.value;
    const resolvedLoc = form.locationId.trim() || locationOptions[0]?.value;

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.officialEmail.trim()
    ) {
      dispatch(
        setFormErrorAction(
          "First name, last name, and official email are required.",
        ),
      );
      return;
    }

    try {
      dispatch(setFormErrorAction(null));
      const created = await createEmployee({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        officialEmail: form.officialEmail.trim(),
        phone: form.phone.trim() || undefined,
        departmentId: resolvedDept || undefined,
        designationId: resolvedDes || undefined,
        locationId: resolvedLoc || undefined,
        reportingManagerId: form.reportingManagerId || undefined,
        employmentType: form.employmentType,
        portalRole: form.portalRole,
        createLogin: form.createLogin,
        temporaryPassword: form.temporaryPassword.trim() || undefined,
      }).unwrap();
      if (created.temporaryPassword) {
        toast.success(
          `Employee added. Temporary password: ${created.temporaryPassword}`,
        );
      } else {
        toast.success("Employee added to HRMS directory.");
      }
      dispatch(closeModalAction());
    } catch (err) {
      dispatch(
        setFormErrorAction(
          queryErrorMessage(err, "Failed to register employee."),
        ),
      );
    }
  };

  const handleQuickSeedDefaults = async () => {
    try {
      const dept = await createDepartment({
        name: "Engineering",
        code: "ENG",
      }).unwrap();
      const deptId = (dept as { id?: string })?.id;
      await createDesignation({
        title: "Software Engineer",
        code: "SWE",
        departmentId: deptId,
      }).unwrap();
      toast.success("Starter Engineering department & role created.");
    } catch (err) {
      toast.error(queryErrorMessage(err, "Could not seed default department."));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => dispatch(closeModalAction())}
      onCancel={() => dispatch(closeModalAction())}
      onConfirm={handleConfirm}
      isConfirmLoading={isLoading}
      confirmText="Add Employee"
      cancelText="Cancel"
      size="lg"
      icon={<UserPlus className="size-4" />}
      title="Add Employee to HRMS"
      subtitle="Provision an official employee record in your organization directory."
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
              dispatch(patchEmployeeFormAction({ firstName: e.target.value }))
            }
          />
          <Input
            label="Last Name"
            required
            value={form.lastName}
            onChange={(e) =>
              dispatch(patchEmployeeFormAction({ lastName: e.target.value }))
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Official Email"
            type="email"
            required
            value={form.officialEmail}
            onChange={(e) =>
              dispatch(
                patchEmployeeFormAction({ officialEmail: e.target.value }),
              )
            }
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) =>
              dispatch(patchEmployeeFormAction({ phone: e.target.value }))
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {departmentOptions.length > 0 ? (
            <Dropdown
              label="Department"
              options={departmentOptions}
              value={form.departmentId || departmentOptions[0]?.value || ""}
              placeholder="Select department"
              onChange={(val) =>
                dispatch(patchEmployeeFormAction({ departmentId: String(val) }))
              }
            />
          ) : (
            <Input
              label="Department ID (auto if blank)"
              value={form.departmentId}
              onChange={(e) =>
                dispatch(
                  patchEmployeeFormAction({ departmentId: e.target.value }),
                )
              }
            />
          )}

          {designationOptions.length > 0 ? (
            <Dropdown
              label="Designation"
              options={designationOptions}
              value={form.designationId || designationOptions[0]?.value || ""}
              placeholder="Select designation"
              onChange={(val) =>
                dispatch(
                  patchEmployeeFormAction({ designationId: String(val) }),
                )
              }
            />
          ) : (
            <Input
              label="Designation ID (auto if blank)"
              value={form.designationId}
              onChange={(e) =>
                dispatch(
                  patchEmployeeFormAction({ designationId: e.target.value }),
                )
              }
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {locationOptions.length > 0 && (
            <Dropdown
              label="Office Location"
              options={locationOptions}
              value={form.locationId || locationOptions[0]?.value || ""}
              onChange={(val) =>
                dispatch(patchEmployeeFormAction({ locationId: String(val) }))
              }
            />
          )}
          {managerOptions.length > 0 && (
            <Dropdown
              label="Reporting Manager (Optional)"
              options={managerOptions}
              value={form.reportingManagerId}
              placeholder="None / Direct to Leadership"
              onChange={(val) =>
                dispatch(
                  patchEmployeeFormAction({ reportingManagerId: String(val) }),
                )
              }
            />
          )}
        </div>

        {(departmentOptions.length === 0 ||
          designationOptions.length === 0) && (
          <Banner
            variant="info"
            title="Starter department & role will be provisioned automatically"
            description="Or create starter Engineering department metadata right now."
            button={
              <Button
                size="xs"
                variant="secondary"
                onClick={() => void handleQuickSeedDefaults()}
              >
                Create Starter Metadata
              </Button>
            }
          />
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Dropdown
            label="Employment Type"
            options={EMPLOYMENT_TYPES}
            value={form.employmentType}
            onChange={(val) =>
              dispatch(patchEmployeeFormAction({ employmentType: String(val) }))
            }
          />
          <Dropdown
            label="Portal Role"
            options={[
              { value: "MEMBER", label: "Employee (Member)" },
              { value: "MANAGER", label: "Manager" },
              { value: "HR", label: "HR Specialist" },
            ]}
            value={form.portalRole}
            onChange={(val) =>
              dispatch(
                patchEmployeeFormAction({
                  portalRole: String(val) as "MEMBER" | "MANAGER" | "HR",
                }),
              )
            }
          />
        </div>

        <div className="rounded-xl border border-[var(--gy-border)] bg-[var(--gy-surface-subtle)] p-3 space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--gy-text)]">
            <input
              type="checkbox"
              checked={form.createLogin}
              onChange={(e) =>
                dispatch(
                  patchEmployeeFormAction({ createLogin: e.target.checked }),
                )
              }
            />
            Provision portal login account &amp; organization membership
          </label>
          {form.createLogin && (
            <Input
              label="Temporary Password (optional)"
              type="text"
              placeholder="Auto-generated if left blank"
              value={form.temporaryPassword}
              onChange={(e) =>
                dispatch(
                  patchEmployeeFormAction({
                    temporaryPassword: e.target.value,
                  }),
                )
              }
            />
          )}
        </div>
      </div>
    </Modal>
  );
};
