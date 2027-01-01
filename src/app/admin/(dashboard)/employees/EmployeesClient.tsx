"use client";

import { useLanguage } from "@/context/LanguageContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2 } from "lucide-react";
import { AddEmployeeForm } from "./AddEmployeeForm";
import { EditEmployeeDialog } from "./EditEmployeeDialog";
import { deleteEmployee } from "@/app/admin/actions";

export function EmployeesClient({ employees }: { employees: any[] }) {
  const { t } = useLanguage();

  async function handleDelete(id: string) {
    if (!confirm("Are you sure?")) return;
    const res = await deleteEmployee(id);
    if ((res as any).success) {
      window.location.reload();
    } else {
      alert((res as any).error);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            {t.admin.employees ?? "Employees"}
          </h2>
          <p className="text-sm sm:text-base text-zinc-500">
            {t.admin.manageEmployees ?? "Manage employees"}
          </p>
        </div>
        <AddEmployeeForm />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.admin.allEmployees ?? "All employees"}</CardTitle>
          <CardDescription>{t.admin.viewEditRoster ?? "View and edit roster"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.admin.name ?? "Name"}</TableHead>
                  <TableHead>{t.admin.email ?? "Email"}</TableHead>
                  <TableHead>{t.admin.phone ?? "Phone"}</TableHead>
                  <TableHead>{t.admin.role ?? "Role"}</TableHead>
                  <TableHead className="w-[120px] text-right">{t.admin.actions ?? "Actions"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((emp) => (
                  <TableRow key={emp.id}>
                    <TableCell className="font-medium">{emp.name}</TableCell>
                    <TableCell>{emp.email || "-"}</TableCell>
                    <TableCell>{emp.phone || "-"}</TableCell>
                    <TableCell>{emp.role || "-"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end items-center gap-2">
                        <EditEmployeeDialog employee={emp} />
                        <button
                          onClick={() => handleDelete(emp.id)}
                          className="text-zinc-400 hover:text-red-600 transition-colors"
                          aria-label="Delete employee"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {employees.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-zinc-500 py-6">
                      {t.admin.noEmployees ?? "No employees yet."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
