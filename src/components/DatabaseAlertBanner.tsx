'use client';

import { AlertCircle, Terminal } from 'lucide-react';

export interface DatabaseAlertBannerProps {
  dbErrorType: 'connection_refused' | 'auth_failed' | 'db_missing' | 'table_missing' | 'generic' | null;
  errorMsg: string | null;
}

export function DatabaseAlertBanner({ dbErrorType, errorMsg }: DatabaseAlertBannerProps) {
  if (!dbErrorType) return null;

  let title = 'Database Error';
  let description = '';
  let troubleshootingSteps: string[] = [];
  let showSchemaLink = false;

  switch (dbErrorType) {
    case 'connection_refused':
      title = 'PostgreSQL Server Offline';
      description = 'Next.js is unable to connect to your PostgreSQL database because the connection was refused. This typically means the PostgreSQL service is not running on your local machine.';
      troubleshootingSteps = [
        'Open pgAdmin or your SQL client and check if your local server is online.',
        'On Windows, open "Services" (press Win+R, type "services.msc"), find the "postgresql" service, and click "Start".',
        'Verify that PostgreSQL is running on port 5432.'
      ];
      break;
    case 'auth_failed':
      title = 'Database Authentication Failed';
      description = 'Next.js connected to the PostgreSQL server, but the login credentials were rejected. The username or password in .env.local is incorrect.';
      troubleshootingSteps = [
        'Open the .env.local file in your project root.',
        'Verify that DATABASE_URL contains the correct username and password. The current configuration uses postgres:admin.',
        'Ensure that the user exists and has permission to connect.'
      ];
      break;
    case 'db_missing':
      title = 'PostgreSQL Database Missing';
      description = 'Next.js connected to your PostgreSQL server successfully, but the database named "Durood_Tracker" does not exist.';
      troubleshootingSteps = [
        'Open pgAdmin or run psql on your command line.',
        'Execute: CREATE DATABASE "Durood_Tracker";',
        'Make sure the spelling matches "Durood_Tracker" exactly (with a capital D and capital T).'
      ];
      break;
    case 'table_missing':
      title = 'Database Table Missing';
      description = 'Connected to the "Durood_Tracker" database, but the table "durood_entries" or its views do not exist. You need to run the SQL initialization schema.';
      troubleshootingSteps = [
        'Open the schema.sql file in the root of your project.',
        'Copy the SQL commands.',
        'Open pgAdmin, select "Durood_Tracker" database, open the Query Tool, paste the SQL commands, and execute them.'
      ];
      showSchemaLink = true;
      break;
    case 'generic':
    default:
      title = 'Database Query Error';
      description = errorMsg || 'Failed to communicate with local PostgreSQL database.';
      troubleshootingSteps = [
        'Check your database logs.',
        'Verify if the database is configured properly.'
      ];
      break;
  }

  return (
    <div className="mb-8 p-6 rounded-2xl bg-red-50 border border-red-200 text-red-950 text-sm animate-fade-in-up">
      <div className="flex items-start gap-4">
        <AlertCircle className="w-6 h-6 shrink-0 text-red-650 mt-0.5" />
        <div className="flex-1">
          <p className="font-extrabold text-red-950 text-lg tracking-tight mb-1">{title}</p>
          <p className="text-red-900/90 leading-relaxed text-xs mb-4">{description}</p>
          
          <div className="bg-white/60 rounded-xl p-4 border border-red-200/50">
            <p className="font-bold text-red-950 text-xs flex items-center gap-1.5 mb-2">
              <Terminal className="w-4 h-4 text-red-750" /> Recommended Troubleshooting Steps:
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-red-900/90 leading-relaxed">
              {troubleshootingSteps.map((step, index) => (
                <li key={index} className="pl-1 text-slate-800">
                  <span className="font-medium">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {showSchemaLink && (
          <div className="shrink-0 pt-1">
            <a
              href="file:///c:/Users/muqadasso.iba-suk/Downloads/Durood%20Tracker/schema.sql"
              className="text-xs font-semibold px-4 py-2.5 rounded-xl bg-red-150 hover:bg-red-200 border border-red-200 text-red-900 hover:text-red-950 transition-all select-none shrink-0 inline-flex items-center gap-1.5"
            >
              Open schema.sql
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
