"use server";

import { createClient, updateClient as updateClientApi, deleteClient as deleteClientApi, createEmployee, updateEmployee as updateEmployeeApi, deleteEmployee as deleteEmployeeApi, createTransaction, updateTransaction as updateTransactionApi, deleteTransaction as deleteTransactionApi, createOwnerExpense, updateOwnerExpense as updateOwnerExpenseApi, deleteOwnerExpense as deleteOwnerExpenseApi } from "@/lib/api";
import { errorMessage, requireAdminToken } from "@/lib/requireAdmin";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getApiBaseUrl } from "@/lib/apiConfig";

const ClientSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    company: z.string().optional().or(z.literal("")),
    status: z.enum(["Active", "Lead", "Past"]),
});

export async function addClient(_prevState: unknown, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            name: formData.get("name") as string,
            email: formData.get("email") as string,
            phone: formData.get("phone") as string,
            company: formData.get("company") as string,
            status: formData.get("status") as string,
        };

        const validated = ClientSchema.parse(data);

        await createClient(token, {
            id: crypto.randomUUID(),
            name: validated.name,
            email: validated.email || null,
            phone: validated.phone || null,
            company: validated.company || null,
            status: validated.status,
        });

        revalidatePath("/admin/clients");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to add client") };
    }
}

export async function updateClientStatus(id: string, status: string) {
    try {
        const token = await requireAdminToken();

        await updateClientApi(token, id, { status });
        revalidatePath("/admin/clients");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to update status") };
    }
}

const EmployeeSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    role: z.string().optional().or(z.literal("")),
});

export async function addEmployee(_prevState: unknown, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            name: formData.get("name") as string,
            email: formData.get("email") as string,
            phone: formData.get("phone") as string,
            role: formData.get("role") as string,
        };

        const validated = EmployeeSchema.parse(data);

        await createEmployee(token, {
            id: crypto.randomUUID(),
            name: validated.name,
            email: validated.email || null,
            phone: validated.phone || null,
            role: validated.role || null,
        });

        revalidatePath("/admin/employees");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to add employee") };
    }
}

export async function updateEmployee(id: string, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            name: formData.get("name") as string,
            email: formData.get("email") as string,
            phone: formData.get("phone") as string,
            role: formData.get("role") as string,
        };

        const validated = EmployeeSchema.parse(data);

        await updateEmployeeApi(token, id, {
            name: validated.name,
            email: validated.email || null,
            phone: validated.phone || null,
            role: validated.role || null,
        });

        revalidatePath("/admin/employees");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to update employee") };
    }
}

export async function deleteEmployee(id: string) {
    try {
        const token = await requireAdminToken();

        await deleteEmployeeApi(token, id);
        revalidatePath("/admin/employees");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to delete employee") };
    }
}

const TransactionSchema = z.object({
    amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
    type: z.enum(["Income", "Expense"]),
    category: z.string().min(1, "Category is required"),
    date: z.string().min(1, "Date is required"),
    description: z.string().optional().or(z.literal("")),
    clientId: z.string().optional().or(z.literal("")),
    employeeId: z.string().optional().or(z.literal("")),
});

export async function addTransaction(_prevState: unknown, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            amount: formData.get("amount"),
            type: formData.get("type"),
            category: formData.get("category"),
            date: formData.get("date"),
            description: formData.get("description"),
            clientId: formData.get("clientId"),
            employeeId: formData.get("employeeId"),
        };

        const validated = TransactionSchema.parse(data);

        await createTransaction(token, {
            id: crypto.randomUUID(),
            amount: validated.amount,
            type: validated.type,
            category: validated.category,
            date: new Date(validated.date),
            description: validated.description || null,
            clientId: validated.clientId || null,
            employeeId: (validated as any).employeeId || null,
        });

        revalidatePath("/admin");
        revalidatePath("/admin/finances");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to add transaction") };
    }
}

export async function updateClient(id: string, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            name: formData.get("name") as string,
            email: formData.get("email") as string,
            phone: formData.get("phone") as string,
            company: formData.get("company") as string,
            status: formData.get("status") as string,
        };

        const validated = ClientSchema.parse(data);

        await updateClientApi(token, id, {
            name: validated.name,
            email: validated.email || null,
            phone: validated.phone || null,
            company: validated.company || null,
            status: validated.status,
        });

        revalidatePath("/admin/clients");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to update client") };
    }
}

export async function updateTransaction(id: string, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            amount: formData.get("amount"),
            type: formData.get("type"),
            category: formData.get("category"),
            date: formData.get("date"),
            description: formData.get("description"),
            clientId: formData.get("clientId"),
            employeeId: formData.get("employeeId"),
        };

        const validated = TransactionSchema.parse(data);

        await updateTransactionApi(token, id, {
            amount: validated.amount,
            type: validated.type,
            category: validated.category,
            date: new Date(validated.date),
            description: validated.description || null,
            clientId: validated.clientId || null,
            employeeId: (validated as any).employeeId || null,
        });

        revalidatePath("/admin");
        revalidatePath("/admin/finances");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to update transaction") };
    }
}

export async function deleteTransaction(id: string) {
    try {
        const token = await requireAdminToken();

        await deleteTransactionApi(token, id);
        revalidatePath("/admin");
        revalidatePath("/admin/finances");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to delete transaction") };
    }
}

const OwnerExpenseSchema = z.object({
    amount: z.coerce.number().min(0.01, "Amount is required"),
    description: z.string().min(1, "Description is required"),
    date: z.string().min(1, "Date is required"),
    paidBy: z.string().min(1, "Paid by is required"),
    receivedBy: z.string().optional().or(z.literal("")),
});

export async function addOwnerExpense(_prevState: unknown, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            amount: formData.get("amount"),
            description: formData.get("description"),
            date: formData.get("date"),
            paidBy: formData.get("paidBy"),
            receivedBy: formData.get("receivedBy"),
        };
        const validated = OwnerExpenseSchema.parse(data);
        await createOwnerExpense(token, {
            id: crypto.randomUUID(),
            amount: validated.amount,
            description: validated.description,
            date: new Date(validated.date).toISOString(),
            paid_by: validated.paidBy,
            received_by: validated.receivedBy || null,
        });
        revalidatePath("/admin/owners-expenses");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to add expense") };
    }
}

export async function updateOwnerExpense(id: string, formData: FormData) {
    try {
        const token = await requireAdminToken();

        const data = {
            amount: formData.get("amount"),
            description: formData.get("description"),
            date: formData.get("date"),
            paidBy: formData.get("paidBy"),
            receivedBy: formData.get("receivedBy"),
        };
        const validated = OwnerExpenseSchema.parse(data);
        await updateOwnerExpenseApi(token, id, {
            amount: validated.amount,
            description: validated.description,
            date: new Date(validated.date).toISOString(),
            paid_by: validated.paidBy,
            received_by: validated.receivedBy || null,
        });
        revalidatePath("/admin/owners-expenses");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to update expense") };
    }
}

export async function deleteOwnerExpense(id: string) {
    try {
        const token = await requireAdminToken();

        await deleteOwnerExpenseApi(token, id);
        revalidatePath("/admin/owners-expenses");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to delete expense") };
    }
}

export async function resetRestaurantOwnerPassword(restaurantId: number, newPassword: string) {
    try {
        const token = await requireAdminToken();

        const API = getApiBaseUrl();
        const res = await fetch(`${API}/admin/clients/${restaurantId}/reset-password`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({ new_password: newPassword }),
        });

        const json: { message?: string } = await res.json().catch(() => ({}));
        if (!res.ok) return { error: json.message || "Failed to reset password" };

        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to reset password") };
    }
}

export async function deleteClient(id: string) {
    try {
        const token = await requireAdminToken();

        await deleteClientApi(token, id);
        revalidatePath("/admin/clients");
        return { success: true };
    } catch (error) {
        return { error: errorMessage(error, "Failed to delete client. Make sure it has no active projects.") };
    }
}
