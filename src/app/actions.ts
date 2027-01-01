"use server";

import { revalidatePath } from "next/cache";
import { requireAdminToken } from "@/lib/requireAdmin";
import {
    getTransactions, createTransaction, updateTransaction, deleteTransaction,
    getInvestments, createInvestment, updateInvestment as apiUpdateInvestment, deleteInvestment as apiDeleteInvestment,
    getReserves, createReserve, updateReserve as apiUpdateReserve, deleteReserve as apiDeleteReserve,
    getProjects, createProject, updateProject as apiUpdateProject, deleteProject as apiDeleteProject
} from "@/lib/api";

export async function addInvestment(formData: FormData) {
    const token = await requireAdminToken();

    const amount = Number(formData.get("amount"));
    const description = formData.get("description") as string;
    const category = formData.get("category") as string;

    if (!amount || amount <= 0 || !category) {
        throw new Error("Invalid input");
    }

    const allTransactions = await getTransactions(token);
    let totalRevenue = 0;
    let totalExpenses = 0;
    let totalInvestments = 0;

    allTransactions.forEach((t: any) => {
        if (t.type === 'Income') totalRevenue += t.amount;
        if (t.type === 'Expense') {
            if (t.isInvestment) totalInvestments += t.amount;
            else totalExpenses += t.amount;
        }
    });

    const netProfit = totalRevenue - totalExpenses;
    const availableForInvestment = netProfit - totalInvestments;

    if (amount > availableForInvestment) {
        throw new Error("Investment amount exceeds available funds");
    }

    const newTransactionJson = await createTransaction(token, {
        id: crypto.randomUUID(),
        amount,
        type: "Expense",
        category: "Investment",
        description: description || `Investment into ${category}`,
        date: new Date().toISOString(),
        isInvestment: true,
    });

    const newTransaction = newTransactionJson.data;

    const newId = crypto.randomUUID();
    await createInvestment(token, {
        id: newId,
        amount,
        description: description || "Investment",
        category,
        date: new Date().toISOString(),
        transaction_id: newTransaction.id,
    });

    revalidatePath('/admin');
}

export async function addReserve(formData: FormData) {
    const token = await requireAdminToken();

    const amount = Number(formData.get("amount"));
    const description = formData.get("description") as string;

    if (!amount || amount <= 0) {
        throw new Error("Invalid input");
    }

    const newId = crypto.randomUUID();
    await createReserve(token, {
        id: newId,
        amount,
        description: description || "General Reserve",
        date: new Date().toISOString(),
    });

    revalidatePath('/admin');
}

export async function deleteReserve(id: string) {
    const token = await requireAdminToken();

    await apiDeleteReserve(token, id);
    revalidatePath('/admin');
}

export async function updateReserve(id: string, formData: FormData) {
    const token = await requireAdminToken();

    const amount = Number(formData.get("amount"));
    const description = formData.get("description") as string;

    await apiUpdateReserve(token, id, {
        amount,
        description,
    });
    revalidatePath('/admin');
}

export async function deleteInvestment(id: string) {
    const token = await requireAdminToken();

    const investments = await getInvestments(token);
    const inv = investments.find((i: any) => i.id === id);

    if (inv && inv.transaction_id) {
        await deleteTransaction(token, inv.transaction_id).catch(() => null);
    }

    await apiDeleteInvestment(token, id);
    revalidatePath('/admin');
}

export async function updateInvestment(id: string, formData: FormData) {
    const token = await requireAdminToken();

    const amount = Number(formData.get("amount"));
    const description = formData.get("description") as string;
    const category = formData.get("category") as string;

    if (!amount || amount <= 0) {
        throw new Error("Invalid input");
    }

    const investments = await getInvestments(token);
    const inv = investments.find((i: any) => i.id === id);
    if (!inv) throw new Error("Investment not found");

    if (inv.transaction_id) {
        await updateTransaction(token, inv.transaction_id, {
            amount,
            description: `Investment: ${description || category}`
        });
    }

    await apiUpdateInvestment(token, id, {
        amount,
        description: description || "Investment",
        category,
    });
    revalidatePath('/admin');
}

import { z } from "zod";

const workProjectSchema = z.object({
    title: z.string().min(1, "Title is required"),
    descriptionAr: z.string().optional(),
    descriptionEn: z.string().optional(),
    category: z.string().min(1, "Category is required"),
    imageUrl: z.string().min(1, "Image URL is required").url("Must be a valid URL"),
    liveLink: z.string().url("Must be a valid URL").optional().or(z.literal('')),
    featured: z.boolean().default(false),
    results: z.string().optional(),
    resultsAr: z.string().optional(),
});

export async function addWorkProject(formData: FormData) {
    const token = await requireAdminToken();

    const rawData = {
        title: formData.get("title") as string,
        descriptionAr: formData.get("descriptionAr") as string,
        descriptionEn: formData.get("descriptionEn") as string,
        category: formData.get("category") as string,
        imageUrl: formData.get("imageUrl") as string,
        liveLink: formData.get("liveLink") as string,
        featured: formData.get("featured") === "true",
        results: formData.get("results") as string,
        resultsAr: formData.get("resultsAr") as string,
    };

    const validatedData = workProjectSchema.parse(rawData);

    const resultsArray = validatedData.results ? validatedData.results.split(',').map(r => r.trim()).filter(Boolean) : [];
    const resultsArArray = validatedData.resultsAr ? validatedData.resultsAr.split(',').map(r => r.trim()).filter(Boolean) : [];
    const newId = crypto.randomUUID();

    await createProject(token, {
        id: newId,
        name: validatedData.title,
        title: validatedData.title,
        description_ar: validatedData.descriptionAr,
        description_en: validatedData.descriptionEn,
        category: validatedData.category,
        image_url: validatedData.imageUrl,
        live_link: validatedData.liveLink || null,
        featured: validatedData.featured,
        results: resultsArray,
        results_ar: resultsArArray,
        status: 'COMPLETED',
    });

    revalidatePath('/admin/work');
    revalidatePath('/work');
}

export async function updateWorkProject(id: string, formData: FormData) {
    const token = await requireAdminToken();

    const rawData = {
        title: formData.get("title") as string,
        descriptionAr: formData.get("descriptionAr") as string,
        descriptionEn: formData.get("descriptionEn") as string,
        category: formData.get("category") as string,
        imageUrl: formData.get("imageUrl") as string,
        liveLink: formData.get("liveLink") as string,
        featured: formData.get("featured") === "true",
        results: formData.get("results") as string,
        resultsAr: formData.get("resultsAr") as string,
    };

    const validatedData = workProjectSchema.parse(rawData);

    const resultsArray = validatedData.results ? validatedData.results.split(',').map(r => r.trim()).filter(Boolean) : [];
    const resultsArArray = validatedData.resultsAr ? validatedData.resultsAr.split(',').map(r => r.trim()).filter(Boolean) : [];

    await apiUpdateProject(token, id, {
        name: validatedData.title,
        title: validatedData.title,
        description_ar: validatedData.descriptionAr,
        description_en: validatedData.descriptionEn,
        category: validatedData.category,
        image_url: validatedData.imageUrl,
        live_link: validatedData.liveLink || null,
        featured: validatedData.featured,
        results: resultsArray,
        results_ar: resultsArArray,
    });

    revalidatePath('/admin/work');
    revalidatePath('/work');
}

export async function deleteWorkProject(id: string) {
    const token = await requireAdminToken();

    await apiDeleteProject(token, id);
    revalidatePath('/admin/work');
    revalidatePath('/work');
}

export async function updateProjectOrder(orderedIds: string[]) {
    const token = await requireAdminToken();

    const promises = orderedIds.map((id, index) =>
        apiUpdateProject(token, id, { order: index })
    );
    await Promise.all(promises);
    revalidatePath('/admin/work');
    revalidatePath('/work');
}
