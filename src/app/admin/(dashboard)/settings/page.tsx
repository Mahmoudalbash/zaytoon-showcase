import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900">Settings</h2>
                <p className="text-zinc-500">Manage your admin preferences.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Account Details</CardTitle>
                    <CardDescription>Update your email, password, and preferences. (Coming soon)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <div className="text-sm font-medium">Logged in as</div>
                        <div className="text-zinc-500">Administrator</div>
                    </div>
                    <Button disabled>Save Changes</Button>
                </CardContent>
            </Card>
        </div>
    );
}
