"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AddClientForm } from "./AddClientForm";
import { useLanguage } from "@/context/LanguageContext";
import { updateClientStatus, deleteClient } from "@/app/admin/actions";
import { Trash2 } from "lucide-react";
import { EditClientDialog } from "./EditClientDialog";

export function ClientsClient({ clients }: { clients: any[] }) {
    const { t } = useLanguage();

    async function handleStatusChange(id: string, status: string) {
        const res = await updateClientStatus(id, status);
        if (res.success) {
            window.location.reload();
        } else {
            alert(res.error);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm("Are you sure? All data related to this client might be lost or the deletion will fail if they have active projects.")) return;
        const res = await deleteClient(id);
        if (res.success) {
            window.location.reload();
        } else {
            alert(res.error);
        }
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-zinc-900">{t.admin.clients}</h2>
                    <p className="text-zinc-500">{t.admin.manageClients}</p>
                </div>
                <AddClientForm />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>{t.admin.allClients}</CardTitle>
                    <CardDescription>{t.admin.viewEditRoster}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t.admin.name}</TableHead>
                                <TableHead>{t.admin.company}</TableHead>
                                <TableHead>{t.admin.email}</TableHead>
                                <TableHead>{t.admin.status}</TableHead>
                                <TableHead>{t.admin.projects}</TableHead>
                                <TableHead className="text-right">{t.admin.actions}</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {clients.map((client) => (
                                <TableRow key={client.id}>
                                    <TableCell className="font-medium">{client.name}</TableCell>
                                    <TableCell>{client.company || "-"}</TableCell>
                                    <TableCell>{client.email || "-"}</TableCell>
                                    <TableCell>
                                        <Badge variant={client.status === "Active" ? "default" : client.status === "Lead" ? "secondary" : "outline"}>
                                            {client.status === "Active" ? t.admin.active : client.status === "Lead" ? t.admin.lead : t.admin.past}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{(client.projects || []).length} {t.admin.projects}</TableCell>
                                    <TableCell className="text-right">
                                        <select
                                            defaultValue={client.status}
                                            onChange={(e) => handleStatusChange(client.id, e.target.value)}
                                            className="text-xs border rounded p-1 bg-white"
                                        >
                                            <option value="Active">{t.admin.active}</option>
                                            <option value="Lead">{t.admin.lead}</option>
                                            <option value="Past">{t.admin.past}</option>
                                        </select>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <EditClientDialog client={client} />
                                            <button
                                                onClick={() => handleDelete(client.id)}
                                                className="text-zinc-400 hover:text-red-600 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {clients.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-zinc-500 py-6">
                                        {t.admin.noClients}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
