import React from 'react';

const SupabaseGoogleAuthNotice: React.FC = () => {
    return (
        <div className="p-4 mt-4 bg-yellow-900/20 border border-yellow-500 rounded-lg text-yellow-200 text-sm">
            <h3 className="font-bold mb-2">Google Provider Not Enabled</h3>
            <p className="mb-3">
                To use Google Sign-In, you need to enable it in your Supabase project settings.
            </p>
            <ol className="list-decimal list-inside space-y-2">
                <li>
                    Go to your <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-green-400 underline hover:text-green-300">Supabase project dashboard</a>.
                </li>
                <li>
                    Navigate to <strong>Authentication</strong> in the sidebar, then click on <strong>Providers</strong>.
                </li>
                <li>
                    Find <strong>Google</strong> in the list and enable it.
                </li>
                <li>
                    You will need to get a <strong>Client ID</strong> and <strong>Client Secret</strong> from the Google Cloud Console. Follow the official Supabase guide to set this up correctly.
                </li>
                <li>
                    Make sure to add the <strong>Redirect URI</strong> provided by Supabase into your Google Cloud OAuth 2.0 Client ID settings.
                </li>
            </ol>
        </div>
    );
};

export default SupabaseGoogleAuthNotice;
