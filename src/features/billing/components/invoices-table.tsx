"use client";

import { Chip, Table, Typography, useToast, type Column } from "@galyan/ui";
import { Download, FileText } from "lucide-react";
import { formatDate } from "@/utils/format";
import { METHOD_LABELS, money } from "@/features/payments/common/constants";
import {
  tablePagination,
  type PaginationMeta,
} from "@/features/common/pagination";
import { INVOICE_CHIP } from "@/features/billing/common/constants";
import type { InvoiceRow } from "@/features/billing/types";

export interface InvoicesTableProps {
  invoices: InvoiceRow[];
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
}

const buildInvoiceColumns = (
  onDownloadPdf: (row: InvoiceRow) => void,
): Column<InvoiceRow>[] => [
  {
    key: "number",
    header: "Invoice",
    accessor: (row) => (
      <div className="flex items-center gap-2">
        <FileText className="size-4 shrink-0 text-[var(--gy-text-secondary)]" />
        <Typography
          variant="span"
          weight="medium"
          textColor="var(--gy-text)"
          className="font-mono text-xs sm:text-sm"
        >
          {row.invoiceNumber}
        </Typography>
      </div>
    ),
  },
  {
    key: "date",
    header: "Date",
    width: "140px",
    accessor: (row) => (
      <Typography
        variant="span"
        textColor="var(--gy-text-secondary)"
        className="text-xs font-mono"
      >
        {formatDate(row.paidAt ?? row.createdAt)}
      </Typography>
    ),
  },
  {
    key: "method",
    header: "Paid with",
    width: "150px",
    accessor: (row) => (
      <Typography
        variant="span"
        textColor="var(--gy-text-secondary)"
        className="text-xs"
      >
        {row.paymentMethod
          ? (METHOD_LABELS[row.paymentMethod.toLowerCase()] ??
            (row.paymentMethod === "RAZORPAY" ? "Razorpay" : row.paymentMethod))
          : "—"}
      </Typography>
    ),
  },
  {
    key: "status",
    header: "Status",
    width: "100px",
    accessor: (row) => (
      <Chip
        variant={INVOICE_CHIP[row.status.toUpperCase()] ?? "neutral"}
        size="xs"
      >
        {row.status.charAt(0) + row.status.slice(1).toLowerCase()}
      </Chip>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    width: "130px",
    align: "right",
    accessor: (row) => (
      <Typography
        variant="span"
        weight="bold"
        textColor="var(--gy-text)"
        className="text-xs sm:text-sm"
      >
        {money(row.amount, row.currency, 2)}
      </Typography>
    ),
  },
  {
    key: "pdf",
    header: "",
    width: "60px",
    align: "right",
    accessor: (row) =>
      row.status.toUpperCase() === "PAID" || row.invoicePdfUrl ? (
        <button
          type="button"
          onClick={() => onDownloadPdf(row)}
          className="p-1 rounded text-[var(--gy-primary)] hover:bg-[var(--gy-surface-hover)] inline-flex transition-colors"
          aria-label={`Download PDF ${row.invoiceNumber}`}
        >
          <Download className="size-4" />
        </button>
      ) : null,
  },
];

export const InvoicesTable = ({
  invoices,
  meta,
  onPageChange,
}: InvoicesTableProps) => {
  const { toast } = useToast();

  const handleDownloadPdf = async (row: InvoiceRow) => {
    try {
      const res = await fetch(
        `/api/v1/finance/current/invoices/${encodeURIComponent(row.id)}/pdf`,
        { credentials: "include" },
      );
      if (!res.ok) throw new Error("Failed to download GST invoice PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${row.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to download invoice PDF.",
      );
    }
  };

  if (invoices.length === 0) {
    return (
      <div className="py-8 text-center">
        <Typography
          variant="p"
          textColor="var(--gy-text-subtle)"
          className="text-xs sm:text-sm"
        >
          No invoices yet. Invoices appear here once a paid plan is active.
        </Typography>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0">
      <Table<InvoiceRow>
        columns={buildInvoiceColumns((row) => void handleDownloadPdf(row))}
        data={invoices}
        rowKey={(row: InvoiceRow) => row.id}
        hoverable
        size="sm"
        pagination={tablePagination(meta)}
        onPageChange={onPageChange}
      />
    </div>
  );
};
