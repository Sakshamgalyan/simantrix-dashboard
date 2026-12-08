"use client";

import React, { useMemo } from "react";
import { Banner, Dropdown, Input, Modal, Toggle, useToast } from "@galyan/ui";
import { CalendarPlus } from "lucide-react";
import { queryErrorMessage } from "@/store";
import { useHolidays } from "@/features/holidays/context";
import {
  closeHolidayModalAction,
  patchHolidayFormAction,
  setHolidaysFormErrorAction,
} from "@/features/holidays/context/action";
import {
  useCreateOrgHolidayMutation,
  useGetHolidayLocationsQuery,
  useUpdateOrgHolidayMutation,
} from "@/features/holidays/context/api";

export const HolidayFormModal: React.FC = () => {
  const { state, dispatch } = useHolidays();
  const { toast } = useToast();
  const { data: locations } = useGetHolidayLocationsQuery();
  const [createHoliday, { isLoading: isCreating }] =
    useCreateOrgHolidayMutation();
  const [updateHoliday, { isLoading: isUpdating }] =
    useUpdateOrgHolidayMutation();

  const isEditing = Boolean(state.holidayForm.id);
  const isSubmitting = isCreating || isUpdating;

  const locationOptions = useMemo(
    () => [
      { value: "", label: "All Campuses / Entire Organization" },
      ...(locations ?? []).map((loc) => ({
        value: loc.id,
        label: `${loc.name}${loc.city ? ` · ${loc.city}` : ""}`,
      })),
    ],
    [locations],
  );

  if (!state.isHolidayModalOpen) return null;

  const form = state.holidayForm;

  const handleConfirm = async () => {
    if (!form.name.trim() || !form.date) {
      dispatch(
        setHolidaysFormErrorAction("Holiday name and date are required."),
      );
      return;
    }

    try {
      dispatch(setHolidaysFormErrorAction(null));
      if (isEditing && form.id) {
        await updateHoliday({
          id: form.id,
          name: form.name.trim(),
          date: form.date,
          locationId: form.locationId ? form.locationId : null,
          isOptional: form.isOptional,
          description: form.description.trim() || null,
        }).unwrap();
        toast.success(`Holiday "${form.name.trim()}" updated.`);
      } else {
        await createHoliday({
          name: form.name.trim(),
          date: form.date,
          locationId: form.locationId || undefined,
          isOptional: form.isOptional,
          description: form.description.trim() || undefined,
          notifyOrganization: form.notifyOrganization,
        }).unwrap();
        toast.success(
          form.notifyOrganization
            ? `Holiday "${form.name.trim()}" added & all members notified.`
            : `Holiday "${form.name.trim()}" added to calendar.`,
        );
      }
      dispatch(closeHolidayModalAction());
    } catch (err) {
      dispatch(
        setHolidaysFormErrorAction(
          queryErrorMessage(err, "Failed to save organization holiday."),
        ),
      );
    }
  };

  return (
    <Modal
      isOpen={state.isHolidayModalOpen}
      onClose={() => dispatch(closeHolidayModalAction())}
      onCancel={() => dispatch(closeHolidayModalAction())}
      onConfirm={handleConfirm}
      isConfirmLoading={isSubmitting}
      confirmText={isEditing ? "Save Changes" : "Create Holiday"}
      cancelText="Cancel"
      size="md"
      icon={<CalendarPlus className="size-4" />}
      title={isEditing ? "Edit Organization Holiday" : "Configure New Holiday"}
      subtitle="Mandatory holidays pause virtual office punch-ins and prevent 11:59 PM absent marking."
    >
      <div className="space-y-4">
        {state.formError && (
          <Banner
            variant="danger"
            title="Error"
            description={state.formError}
          />
        )}

        <Input
          label="Holiday Name"
          required
          placeholder="e.g. Founders Day, Diwali, Annual Retreat"
          value={form.name}
          onChange={(e) =>
            dispatch(patchHolidayFormAction({ name: e.target.value }))
          }
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={(e) =>
              dispatch(patchHolidayFormAction({ date: e.target.value }))
            }
          />

          <Dropdown
            label="Campus / Location Scope"
            options={locationOptions}
            value={form.locationId}
            onChange={(val) =>
              dispatch(patchHolidayFormAction({ locationId: String(val) }))
            }
          />
        </div>

        <Input
          label="Description (Optional)"
          placeholder="Notes shown on calendar and notifications..."
          value={form.description}
          onChange={(e) =>
            dispatch(patchHolidayFormAction({ description: e.target.value }))
          }
        />

        <div className="rounded-xl border border-[var(--gy-border)] p-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[var(--gy-text)]">
              Optional / Floater Holiday
            </div>
            <div className="text-[11px] text-[var(--gy-text-secondary)]">
              Leave off for mandatory company closure (attendance &amp; absent
              checks paused).
            </div>
          </div>
          <Toggle
            checked={form.isOptional}
            onChange={(e) =>
              dispatch(patchHolidayFormAction({ isOptional: e.target.checked }))
            }
            size="sm"
          />
        </div>

        {!isEditing && (
          <div className="rounded-xl border border-[var(--gy-primary)]/25 bg-[var(--gy-primary)]/5 p-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[var(--gy-text)]">
                Notify All Organization Users
              </div>
              <div className="text-[11px] text-[var(--gy-text-secondary)]">
                Send an instant in-app &amp; virtual office notification when
                creating this holiday.
              </div>
            </div>
            <Toggle
              checked={form.notifyOrganization}
              onChange={(e) =>
                dispatch(
                  patchHolidayFormAction({
                    notifyOrganization: e.target.checked,
                  }),
                )
              }
              size="sm"
            />
          </div>
        )}
      </div>
    </Modal>
  );
};
