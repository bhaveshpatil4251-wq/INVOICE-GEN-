import React from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

const AdminSettings = () => {
  return (
    <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Settings</h1>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-medium">Maintenance Mode</h3>
                    <p className="text-sm text-gray-500">Disable access for non-admin users.</p>
                </div>
                <Switch />
            </div>
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-medium">Allow New Registrations</h3>
                    <p className="text-sm text-gray-500">Toggle public sign-ups.</p>
                </div>
                <Switch defaultChecked />
            </div>
             <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-medium">Email Notifications</h3>
                    <p className="text-sm text-gray-500">Global toggle for system emails.</p>
                </div>
                <Switch defaultChecked />
            </div>

            <div className="pt-4 border-t">
                <Button className="bg-red-600 hover:bg-red-700 text-white">Save Configuration</Button>
            </div>
        </div>
    </div>
  );
};

export default AdminSettings;