"use client";
import { useState } from "react";
import { addWorkProject, updateWorkProject, deleteWorkProject, updateProjectOrder } from "@/app/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import { GripVertical } from "lucide-react";

export default function WorkClient({ initialProjects }: { initialProjects: any[] }) {
    const { t, dir } = useLanguage();
    const p = t.admin.workManagement;

    const sortedInit = [...initialProjects].sort((a, b) => a.order - b.order);

    const [projects, setProjects] = useState(sortedInit);
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

    const [form, setForm] = useState({
        title: "",
        descriptionAr: "",
        descriptionEn: "",
        category: "",
        imageUrl: "",
        liveLink: "",
        results: "",
        resultsAr: "",
    });

    const resetForm = () => {
        setForm({
            title: "", descriptionAr: "", descriptionEn: "", category: "", imageUrl: "", liveLink: "", results: "", resultsAr: ""
        });
        setIsEditing(false);
        setEditingId(null);
    };

    const handleEdit = (proj: any) => {
        setForm({
            title: proj.title || proj.name || "",
            descriptionAr: proj.descriptionAr || "",
            descriptionEn: proj.descriptionEn || "",
            category: proj.category || "",
            imageUrl: proj.imageUrl || "",
            liveLink: proj.liveLink || "",
            results: Array.isArray(proj.results) ? proj.results.join(", ") : (proj.results || ""),
            resultsAr: Array.isArray(proj.resultsAr) ? proj.resultsAr.join(", ") : (proj.resultsAr || ""),
        });
        setEditingId(proj.id);
        setIsEditing(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm(p.confirmDelete)) return;
        setLoading(true);
        await deleteWorkProject(id);
        setLoading(false);
        window.location.reload();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));

        try {
            if (isEditing && editingId) {
                await updateWorkProject(editingId, fd);
            } else {
                await addWorkProject(fd);
            }
            window.location.reload();
        } catch (e: any) {
            console.error(e);
            alert(p.errorSaving + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDragStart = (e: React.DragEvent, idx: number) => {
        if (isEditing) return;
        setDraggedIdx(idx);
        e.dataTransfer.effectAllowed = "move";

        const img = new Image();
        img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
        e.dataTransfer.setDragImage(img, 0, 0);
    };

    const handleDragEnter = (e: React.DragEvent, targetIdx: number) => {
        e.preventDefault();
        if (draggedIdx === null || draggedIdx === targetIdx || isEditing) return;

        setProjects(prev => {
            const newOrder = [...prev];
            const item = newOrder.splice(draggedIdx, 1)[0];
            newOrder.splice(targetIdx, 0, item);
            setDraggedIdx(targetIdx);
            return newOrder;
        });
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDragEnd = async () => {
        setDraggedIdx(null);
        if (isEditing) return;
        try {
            const orderedIds = projects.map(p => p.id);
            await updateProjectOrder(orderedIds);
        } catch (err) {
            console.error("Failed to order items", err);
        }
    };

    return (
        <div className="space-y-6 w-full px-4 sm:px-6 lg:px-8" dir={dir}>
            <div className="flex justify-between items-center bg-[#FFFFFF] p-6 rounded-xl border border-[#2D4A3E]/20 shadow-sm">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#2D4A3E]">{p.title}</h1>
                    <p className="text-zinc-500 text-sm mt-1">{p.subtitle}</p>
                    <p className="text-[#C9A961] text-xs font-semibold mt-2 flex items-center gap-2">
                        <GripVertical size={14} /> {p.dragToReorder}
                    </p>
                </div>
                {!isEditing && (
                    <Button onClick={() => setIsEditing(true)} className="bg-[#2D4A3E] hover:bg-[#1E332A] text-white font-semibold">
                        {p.addProject}
                    </Button>
                )}
            </div>

            {isEditing && (
                <Card className="bg-[#FFFFFF] border-2 border-[#2D4A3E] shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-[#2D4A3E]">{editingId ? p.editProject : p.newProject}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4 text-zinc-900">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{p.projectTitle}</label>
                                    <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required className="border-zinc-300 focus-visible:ring-[#2D4A3E]" />
                                </div>
                                <div className="space-y-3 md:col-span-2 bg-zinc-50 p-4 border border-zinc-200 rounded-lg">
                                    <label className="text-sm font-bold text-[#2D4A3E]">{p.category}</label>
                                    <div className="flex flex-wrap gap-2 mb-2" dir="ltr">
                                        {["Web Development", "Digital Strategy & Marketing", "Ad Management", "Social Media Management", "Creative Design & Video Production", "SEO & Performance Optimization"].map(cat => {
                                            const catsArray = form.category.split(',').map(c => c.trim()).filter(Boolean);
                                            const isSelected = catsArray.includes(cat);
                                            return (
                                                <button
                                                    type="button"
                                                    key={cat}
                                                    onClick={() => {
                                                        if (isSelected) {
                                                            setForm({ ...form, category: catsArray.filter(c => c !== cat).join(', ') });
                                                        } else {
                                                            setForm({ ...form, category: [...catsArray, cat].join(', ') });
                                                        }
                                                    }}
                                                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${isSelected ? 'bg-[#2D4A3E] text-white border-[#2D4A3E]' : 'bg-white text-zinc-600 border-zinc-300 hover:border-[#2D4A3E]'}`}
                                                >
                                                    {isSelected ? "✓ " : "+ "}{cat}
                                                </button>
                                            )
                                        })}
                                    </div>
                                    <Input
                                        value={form.category}
                                        onChange={e => setForm({...form, category: e.target.value})}
                                        required
                                        placeholder={p.categoryPlaceholder}
                                        className="border-zinc-300 focus-visible:ring-[#2D4A3E]"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{p.results}</label>
                                    <Input value={form.results} onChange={e => setForm({...form, results: e.target.value})} placeholder={p.resultsPlaceholder} className="border-zinc-300 focus-visible:ring-[#2D4A3E]" dir="ltr" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{p.resultsArLabel}</label>
                                    <Input value={form.resultsAr} onChange={e => setForm({...form, resultsAr: e.target.value})} placeholder={p.resultsPlaceholder} dir="rtl" className="border-zinc-300 focus-visible:ring-[#2D4A3E] text-right" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{p.descriptionEn}</label>
                                    <Input value={form.descriptionEn} onChange={e => setForm({...form, descriptionEn: e.target.value})} className="border-zinc-300 focus-visible:ring-[#2D4A3E] text-left" dir="ltr" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{p.descriptionAr}</label>
                                    <Input value={form.descriptionAr} onChange={e => setForm({...form, descriptionAr: e.target.value})} dir="rtl" className="border-zinc-300 focus-visible:ring-[#2D4A3E] text-right" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{p.imageUrl}</label>
                                    <Input type="url" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} required placeholder="https://..." className="border-zinc-300 focus-visible:ring-[#2D4A3E]" dir="ltr" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{p.liveLink}</label>
                                    <Input type="url" value={form.liveLink} onChange={e => setForm({...form, liveLink: e.target.value})} placeholder="https://..." className="border-zinc-300 focus-visible:ring-[#2D4A3E]" dir="ltr" />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-6 border-t mt-6">
                                <Button type="submit" disabled={loading} className="bg-[#2D4A3E] hover:bg-[#1E332A] text-white">
                                    {loading ? p.saving : p.save}
                                </Button>
                                <Button type="button" onClick={resetForm} disabled={loading} variant="outline" className="text-[#2D4A3E] border-[#2D4A3E] hover:bg-zinc-100">
                                    {p.cancel}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-4">
                {projects.map((proj: any, index: number) => (
                    <div
                        key={proj.id}
                        draggable={!isEditing}
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragEnter={(e) => handleDragEnter(e, index)}
                        onDragOver={handleDragOver}
                        onDragEnd={handleDragEnd}
                        className={`transition-all duration-300 cursor-grab active:cursor-grabbing ${draggedIdx === index ? 'opacity-30 scale-95 z-10' : 'scale-100'} ${isEditing ? 'opacity-60 pointer-events-none' : ''}`}
                    >
                        <Card className="bg-[#FFFFFF] border-2 border-zinc-100 shadow transition-all hover:shadow-lg overflow-hidden flex flex-col group relative h-full">
                            {!isEditing && (
                                <div className="absolute top-2 left-2 z-10 p-1.5 bg-black/50 backdrop-blur rounded-md text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                    <GripVertical size={16} />
                                </div>
                            )}

                            {proj.imageUrl && (
                                <div className="relative overflow-hidden h-48 border-b pointer-events-none">
                                    <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                </div>
                            )}
                            <CardContent className="p-5 flex-1 flex flex-col items-start min-h-[140px]">
                                <h3 className="font-bold text-xl text-[#2D4A3E] w-full truncate">{proj.title || proj.name}</h3>
                                <p className="text-[#C9A961] text-xs uppercase tracking-widest font-bold mb-3">{proj.category}</p>
                                <p className="text-zinc-600 text-sm line-clamp-3 w-full flex-1">
                                    {dir === 'rtl' ? (proj.descriptionAr || proj.descriptionEn) : (proj.descriptionEn || proj.descriptionAr)}
                                </p>

                                <div className="flex gap-2 mt-6 w-full pt-4 border-t border-zinc-100">
                                    <Button onClick={() => handleEdit(proj)} variant="outline" className="flex-1 border-[#2D4A3E] text-[#2D4A3E] hover:bg-[#2D4A3E] hover:text-white transition-colors cursor-pointer" onPointerDown={e => e.stopPropagation()}>
                                        {p.edit}
                                    </Button>
                                    <Button onClick={() => handleDelete(proj.id)} className="flex-1 bg-[#B87333] hover:bg-[#A06020] text-white border-0 transition-colors cursor-pointer" onPointerDown={e => e.stopPropagation()}>
                                        {p.delete}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                ))}

                {projects.length === 0 && !isEditing && (
                    <div className="col-span-full flex flex-col items-center justify-center py-20 border-2 border-dashed border-zinc-300 rounded-xl bg-zinc-50">
                        <div className="text-zinc-400 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
                        </div>
                        <h3 className="text-lg font-bold text-[#2D4A3E]">{p.noProjects}</h3>
                        <p className="text-zinc-500 mb-6 text-sm">{p.noProjectsSub}</p>
                        <Button onClick={() => setIsEditing(true)} className="bg-[#2D4A3E] hover:bg-[#1E332A] text-white">
                            {p.addFirstProject}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
